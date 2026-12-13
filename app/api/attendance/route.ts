import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const url = new URL(req.url);
  const employeeIdParam = url.searchParams.get("employeeId");
  let query = `SELECT a.*, e.full_name FROM attendance a JOIN employees e ON e.id = a.employee_id`;
  const args: (string | number)[] = [];
  if (session.role === "worker") { query += " WHERE a.employee_id = ?"; args.push(session.employeeId!); }
  else if (employeeIdParam) { query += " WHERE a.employee_id = ?"; args.push(Number(employeeIdParam)); }
  query += " ORDER BY a.date DESC LIMIT 200";
  const records = db.prepare(query).all(...args);
  return NextResponse.json({ records });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const body = await req.json();
  const action = body.action as "clock_in" | "clock_out" | "manual";
  let employeeId = session.employeeId;
  if (session.role === "admin" && body.employeeId) employeeId = body.employeeId;
  if (!employeeId) return NextResponse.json({ error: "No employee selected." }, { status: 400 });

  if (action === "manual") {
    if (session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    const { date, clockIn, clockOut, hours } = body;
    const result = db
      .prepare(`INSERT INTO attendance (employee_id, date, clock_in, clock_out, hours) VALUES (?, ?, ?, ?, ?)`)
      .run(employeeId, date, clockIn || null, clockOut || null, hours || null);
    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const now = new Date().toISOString();

  if (action === "clock_in") {
    const open = db.prepare("SELECT id FROM attendance WHERE employee_id = ? AND date = ? AND clock_out IS NULL").get(employeeId, today);
    if (open) return NextResponse.json({ error: "Already clocked in today." }, { status: 409 });
    const result = db.prepare("INSERT INTO attendance (employee_id, date, clock_in) VALUES (?, ?, ?)").run(employeeId, today, now);
    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
  }

  if (action === "clock_out") {
    const open = db.prepare("SELECT * FROM attendance WHERE employee_id = ? AND date = ? AND clock_out IS NULL").get(employeeId, today) as
      | { id: number; clock_in: string } | undefined;
    if (!open) return NextResponse.json({ error: "No open clock-in found for today." }, { status: 409 });
    const hours = (new Date(now).getTime() - new Date(open.clock_in).getTime()) / 1000 / 60 / 60;
    db.prepare("UPDATE attendance SET clock_out = ?, hours = ? WHERE id = ?").run(now, Math.round(hours * 100) / 100, open.id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid action." }, { status: 400 });
}
