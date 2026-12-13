import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const announcements = db.prepare("SELECT * FROM announcements ORDER BY created_at DESC LIMIT 50").all();
  return NextResponse.json({ announcements });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { title, body, author } = await req.json();
  if (!title || !body) return NextResponse.json({ error: "Title and body are required." }, { status: 400 });
  const result = db.prepare("INSERT INTO announcements (title, body, author) VALUES (?, ?, ?)").run(title, body, author || "HR");

  const workers = db.prepare("SELECT id FROM users WHERE role = 'worker'").all() as { id: number }[];
  workers.forEach((w) => {
    db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
      w.id, "Neue Ankündigung", title, "/worker/announcements"
    );
  });

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
