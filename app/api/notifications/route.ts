import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

  const notifications = db
    .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30")
    .all(session.userId);
  const unreadCount = (
    db.prepare("SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND read = 0").get(session.userId) as {
      c: number;
    }
  ).c;

  return NextResponse.json({ notifications, unreadCount });
}
