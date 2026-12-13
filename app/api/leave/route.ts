import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  let query = `SELECT l.*, e.full_name FROM leave_requests l JOIN employees e ON e.id = l.employee_id`;
  const args: number[] = [];
  if (session.role === "worker") { query += " WHERE l.employee_id = ?"; args.push(session.employeeId!); }
  query += " ORDER BY l.created_at DESC";
  const requests = db.prepare(query).all(...args);
  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const body = await req.json();
  const { leaveType, startDate, endDate, reason } = body;
  let employeeId = session.employeeId;
  if (session.role === "admin" && body.employeeId) employeeId = body.employeeId;
  if (!employeeId || !startDate || !endDate) {
    return NextResponse.json({ error: "Employee and date range are required." }, { status: 400 });
  }
  const result = db
    .prepare(`INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)`)
    .run(employeeId, leaveType || "vacation", startDate, endDate, reason || null);

  const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: number }[];
  const emp = db.prepare("SELECT full_name FROM employees WHERE id = ?").get(employeeId) as { full_name: string } | undefined;
  admins.forEach((a) => {
    db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
      a.id, "Neuer Urlaubsantrag", `${emp?.full_name || ""}: ${startDate} – ${endDate}`, "/admin/leave"
    );
  });

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
