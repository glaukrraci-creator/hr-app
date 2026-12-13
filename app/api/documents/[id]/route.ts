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
  const doc = db.prepare("SELECT * FROM documents WHERE id = ?").get(id) as { employee_id: number } | undefined;
  if (!doc) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (session.role === "worker" && session.employeeId !== doc.employee_id) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  return NextResponse.json({ document: doc });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  db.prepare("DELETE FROM documents WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
