import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || !session.employeeId) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const eid = session.employeeId;
  const today = new Date().toISOString().slice(0, 10);

  const employee = db
    .prepare(`SELECT e.full_name, e.job_title, e.photo_data, d.name as department_name FROM employees e LEFT JOIN departments d ON d.id = e.department_id WHERE e.id = ?`)
    .get(eid);
  const latestStub = db.prepare("SELECT net_pay, period_end FROM pay_stubs WHERE employee_id = ? ORDER BY period_start DESC LIMIT 1").get(eid) ?? null;
  const pendingLeave = (db.prepare("SELECT COUNT(*) as c FROM leave_requests WHERE employee_id = ? AND status = 'pending'").get(eid) as { c: number }).c;
  const latestReview = db.prepare("SELECT rating, review_period FROM performance_reviews WHERE employee_id = ? ORDER BY created_at DESC LIMIT 1").get(eid) ?? null;
  const monthHours = (db.prepare(`SELECT COALESCE(SUM(hours), 0) as h FROM attendance WHERE employee_id = ? AND date >= date('now', 'start of month')`).get(eid) as { h: number }).h;
  const openClock = db.prepare("SELECT id, clock_in FROM attendance WHERE employee_id = ? AND date = ? AND clock_out IS NULL").get(eid, today) ?? null;
  const tasks = db
    .prepare(
      `SELECT id, title, status, priority, due_date FROM tasks
       WHERE employee_id = ? AND status IN ('pending','accepted','in_progress')
       ORDER BY CASE status WHEN 'in_progress' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END, created_at DESC LIMIT 5`
    )
    .all(eid);
  const announcements = db.prepare("SELECT id, title, body, created_at FROM announcements ORDER BY created_at DESC LIMIT 2").all();

  return NextResponse.json({ employee, latestStub, pendingLeave, latestReview, monthHours, openClock, tasks, announcements });
}
