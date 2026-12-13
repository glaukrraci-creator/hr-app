import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { id } = await params;
  db.prepare("UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?").run(id, session.userId);
  return NextResponse.json({ ok: true });
}
