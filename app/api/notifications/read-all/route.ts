import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  db.prepare("UPDATE notifications SET read = 1 WHERE user_id = ?").run(session.userId);
  return NextResponse.json({ ok: true });
}
