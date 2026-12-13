import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  const { status } = await req.json();
  if (!["pending", "approved", "rejected"].includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  db.prepare("UPDATE leave_requests SET status = ? WHERE id = ?").run(status, id);

  const leave = db.prepare("SELECT employee_id, start_date, end_date FROM leave_requests WHERE id = ?").get(id) as
    | { employee_id: number; start_date: string; end_date: string } | undefined;
  if (leave) {
    const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(leave.employee_id) as { user_id: number } | undefined;
    if (emp) {
      const statusText = status === "approved" ? "genehmigt" : status === "rejected" ? "abgelehnt" : "aktualisiert";
      db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
        emp.user_id, `Urlaubsantrag ${statusText}`, `${leave.start_date} – ${leave.end_date}`, "/worker/leave"
      );
    }
  }
  return NextResponse.json({ ok: true });
}
