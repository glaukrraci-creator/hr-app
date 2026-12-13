import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  const task = db.prepare("SELECT employee_id, title FROM tasks WHERE id = ?").get(id) as { employee_id: number; title: string } | undefined;
  if (!task) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (session.role === "worker" && session.employeeId !== task.employee_id) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const { message } = await req.json();
  if (!message || !message.trim()) return NextResponse.json({ error: "Message is required." }, { status: 400 });

  let author = "Admin";
  if (session.role === "worker") {
    const emp = db.prepare("SELECT full_name FROM employees WHERE id = ?").get(session.employeeId) as { full_name: string } | undefined;
    author = emp?.full_name || "Employee";
  }
  const result = db.prepare("INSERT INTO task_comments (task_id, author, author_role, message) VALUES (?, ?, ?, ?)").run(id, author, session.role, message.trim());

  if (session.role === "worker") {
    const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: number }[];
    admins.forEach((a) => {
      db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(a.id, "Neuer Kommentar", task.title, "/admin/tasks");
    });
  } else {
    const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(task.employee_id) as { user_id: number } | undefined;
    if (emp) {
      db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(emp.user_id, "Neuer Kommentar", task.title, "/worker/tasks");
    }
  }

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
