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
  const stub = db
    .prepare(`SELECT p.*, e.full_name, e.job_title FROM pay_stubs p JOIN employees e ON e.id = p.employee_id WHERE p.id = ?`)
    .get(id) as { employee_id: number } | undefined;
  if (!stub) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (session.role === "worker" && session.employeeId !== stub.employee_id) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  return NextResponse.json({ stub });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  db.prepare("DELETE FROM pay_stubs WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
