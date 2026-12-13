import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const url = new URL(req.url);
  const employeeIdParam = url.searchParams.get("employeeId");
  let query = `SELECT t.*, e.full_name FROM tasks t JOIN employees e ON e.id = t.employee_id`;
  const args: (string | number)[] = [];
  if (session.role === "worker") { query += " WHERE t.employee_id = ?"; args.push(session.employeeId!); }
  else if (employeeIdParam) { query += " WHERE t.employee_id = ?"; args.push(Number(employeeIdParam)); }
  query += " ORDER BY CASE t.status WHEN 'pending' THEN 0 WHEN 'accepted' THEN 1 WHEN 'in_progress' THEN 2 ELSE 3 END, t.created_at DESC";
  const tasks = db.prepare(query).all(...args);
  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const body = await req.json();
  const { employeeId, title, description, dueDate, priority, checklist } = body;
  if (!employeeId || !title) return NextResponse.json({ error: "Employee and title are required." }, { status: 400 });
  const result = db
    .prepare(`INSERT INTO tasks (employee_id, title, description, due_date, priority, assigned_by) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(employeeId, title, description || null, dueDate || null, ["low", "medium", "high"].includes(priority) ? priority : "medium", "admin");
  const taskId = result.lastInsertRowid;
  if (Array.isArray(checklist) && checklist.length > 0) {
    const insertItem = db.prepare("INSERT INTO task_checklist_items (task_id, text, position) VALUES (?, ?, ?)");
    checklist.forEach((item: string, i: number) => { if (item && item.trim()) insertItem.run(taskId, item.trim(), i); });
  }

  const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(employeeId) as { user_id: number } | undefined;
  if (emp) {
    db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
      emp.user_id, "Neue Aufgabe zugewiesen", title, "/worker/tasks"
    );
  }
  return NextResponse.json({ id: taskId }, { status: 201 });
}
