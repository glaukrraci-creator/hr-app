import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  const task = db.prepare("SELECT employee_id FROM tasks WHERE id = ?").get(id) as { employee_id: number } | undefined;
  if (!task) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (session.role === "worker" && session.employeeId !== task.employee_id) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const { itemId, done } = await req.json();
  db.prepare("UPDATE task_checklist_items SET done = ? WHERE id = ? AND task_id = ?").run(done ? 1 : 0, itemId, id);
  return NextResponse.json({ ok: true });
}
