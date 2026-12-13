import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });

  const today = new Date().toISOString().slice(0, 10);
  const count = (sql: string, ...args: (string | number)[]) =>
    (db.prepare(sql).get(...args) as { c: number }).c;

  const employeeCount = count("SELECT COUNT(*) as c FROM employees WHERE status = 'active'");
  const openTasks = count("SELECT COUNT(*) as c FROM tasks WHERE status IN ('pending','accepted','in_progress')");
  const awaitingAcceptance = count("SELECT COUNT(*) as c FROM tasks WHERE status = 'pending'");
  const pendingLeave = count("SELECT COUNT(*) as c FROM leave_requests WHERE status = 'pending'");

  const clockedIn = db
    .prepare(
      `SELECT a.id, a.clock_in, e.id as employee_id, e.full_name, e.job_title, e.photo_data
       FROM attendance a JOIN employees e ON e.id = a.employee_id
       WHERE a.date = ? AND a.clock_out IS NULL ORDER BY a.clock_in`
    )
    .all(today);

  const inProgress = db
    .prepare(
      `SELECT t.id, t.title, t.started_at, e.full_name, e.photo_data
       FROM tasks t JOIN employees e ON e.id = t.employee_id
       WHERE t.status = 'in_progress' ORDER BY t.started_at DESC LIMIT 6`
    )
    .all();

  const overdue = db
    .prepare(
      `SELECT t.id, t.title, t.due_date, e.full_name
       FROM tasks t JOIN employees e ON e.id = t.employee_id
       WHERE t.due_date IS NOT NULL AND t.due_date < ? AND t.status IN ('pending','accepted','in_progress')
       ORDER BY t.due_date LIMIT 5`
    )
    .all(today);

  const pendingLeaveList = db
    .prepare(
      `SELECT l.id, l.leave_type, l.start_date, l.end_date, e.full_name, e.photo_data
       FROM leave_requests l JOIN employees e ON e.id = l.employee_id
       WHERE l.status = 'pending' ORDER BY l.created_at LIMIT 5`
    )
    .all();

  const trend = db
    .prepare(`SELECT strftime('%Y-%m', period_start) as month, SUM(net_pay) as net FROM pay_stubs GROUP BY month ORDER BY month ASC LIMIT 6`)
    .all();
  const recentAnnouncements = db.prepare("SELECT id, title, body, created_at FROM announcements ORDER BY created_at DESC LIMIT 3").all();

  return NextResponse.json({
    employeeCount, openTasks, awaitingAcceptance, pendingLeave,
    clockedIn, inProgress, overdue, pendingLeaveList, trend, recentAnnouncements,
  });
}
