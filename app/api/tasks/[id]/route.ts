import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  const task = db.prepare(`SELECT t.*, e.full_name FROM tasks t JOIN employees e ON e.id = t.employee_id WHERE t.id = ?`).get(id) as { employee_id: number } | undefined;
  if (!task) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (session.role === "worker" && session.employeeId !== task.employee_id) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const comments = db.prepare("SELECT * FROM task_comments WHERE task_id = ? ORDER BY created_at ASC").all(id);
  const checklist = db.prepare("SELECT * FROM task_checklist_items WHERE task_id = ? ORDER BY position ASC").all(id);
  return NextResponse.json({ task, comments, checklist });
}

const VALID_TRANSITIONS: Record<string, string> = { accept: "accepted", reject: "rejected", start: "in_progress", finish: "completed" };

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id) as { employee_id: number; status: string; title: string } | undefined;
  if (!task) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const body = await req.json();
  const { action } = body;

  if (action && VALID_TRANSITIONS[action]) {
    if (session.role !== "worker" || session.employeeId !== task.employee_id) {
      return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    }
    const validFrom: Record<string, string[]> = { accept: ["pending"], reject: ["pending"], start: ["accepted"], finish: ["in_progress"] };
    if (!validFrom[action].includes(task.status)) return NextResponse.json({ error: "Invalid status transition." }, { status: 409 });
    const newStatus = VALID_TRANSITIONS[action];
    const now = new Date().toISOString();
    const timestampCol = action === "accept" ? "accepted_at" : action === "start" ? "started_at" : action === "finish" ? "completed_at" : null;
    if (timestampCol) db.prepare(`UPDATE tasks SET status = ?, ${timestampCol} = ? WHERE id = ?`).run(newStatus, now, id);
    else db.prepare("UPDATE tasks SET status = ? WHERE id = ?").run(newStatus, id);

    const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: number }[];
    const statusLabel: Record<string, string> = { accepted: "angenommen", rejected: "abgelehnt", in_progress: "gestartet", completed: "abgeschlossen" };
    admins.forEach((a) => {
      db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
        a.id, `Aufgabe ${statusLabel[newStatus]}`, task.title, "/admin/tasks"
      );
    });

    return NextResponse.json({ ok: true, status: newStatus });
  }

  if (session.role === "admin") {
    const { title, description, dueDate, priority } = body;
    db.prepare("UPDATE tasks SET title = ?, description = ?, due_date = ?, priority = ? WHERE id = ?").run(title, description || null, dueDate || null, priority, id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid request." }, { status: 400 });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
