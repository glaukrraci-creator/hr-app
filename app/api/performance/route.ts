import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const url = new URL(req.url);
  const employeeIdParam = url.searchParams.get("employeeId");
  let query = `SELECT p.*, e.full_name FROM performance_reviews p JOIN employees e ON e.id = p.employee_id`;
  const args: (string | number)[] = [];
  if (session.role === "worker") { query += " WHERE p.employee_id = ?"; args.push(session.employeeId!); }
  else if (employeeIdParam) { query += " WHERE p.employee_id = ?"; args.push(Number(employeeIdParam)); }
  query += " ORDER BY p.created_at DESC";
  const reviews = db.prepare(query).all(...args);
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const body = await req.json();
  const { employeeId, reviewPeriod, rating, strengths, improvements, reviewerName } = body;
  if (!employeeId || !reviewPeriod || !rating) return NextResponse.json({ error: "Employee, period, and rating are required." }, { status: 400 });
  const result = db
    .prepare(`INSERT INTO performance_reviews (employee_id, review_period, rating, strengths, improvements, reviewer_name) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(employeeId, reviewPeriod, rating, strengths || null, improvements || null, reviewerName || null);

  const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(employeeId) as { user_id: number } | undefined;
  if (emp) {
    db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
      emp.user_id, "Neue Leistungsbeurteilung", reviewPeriod, "/worker/performance"
    );
  }
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
