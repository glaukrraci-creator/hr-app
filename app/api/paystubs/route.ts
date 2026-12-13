import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const url = new URL(req.url);
  const employeeIdParam = url.searchParams.get("employeeId");
  let query = `SELECT p.*, e.full_name FROM pay_stubs p JOIN employees e ON e.id = p.employee_id`;
  const args: (string | number)[] = [];
  if (session.role === "worker") { query += " WHERE p.employee_id = ?"; args.push(session.employeeId!); }
  else if (employeeIdParam) { query += " WHERE p.employee_id = ?"; args.push(Number(employeeIdParam)); }
  query += " ORDER BY p.period_start DESC";
  const stubs = db.prepare(query).all(...args);
  return NextResponse.json({ stubs });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const body = await req.json();
  const { employeeId, periodStart, periodEnd, grossPay, deductions, notes } = body;
  if (!employeeId || !periodStart || !periodEnd || grossPay == null) {
    return NextResponse.json({ error: "Employee, period, and gross pay are required." }, { status: 400 });
  }
  const gross = Number(grossPay);
  const ded = Number(deductions) || 0;
  const net = gross - ded;
  const result = db
    .prepare(`INSERT INTO pay_stubs (employee_id, period_start, period_end, gross_pay, deductions, net_pay, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(employeeId, periodStart, periodEnd, gross, ded, net, notes || null);

  const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(employeeId) as { user_id: number } | undefined;
  if (emp) {
    db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
      emp.user_id, "Neue Gehaltsabrechnung", `${periodStart} – ${periodEnd}: €${net.toFixed(2)}`, "/worker/paystubs"
    );
  }
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
