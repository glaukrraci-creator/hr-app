import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

  const { currentPassword, newPassword } = await req.json();
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const user = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(session.userId) as
    | { password_hash: string }
    | undefined;
  if (!user || !bcrypt.compareSync(String(currentPassword || ""), user.password_hash)) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 403 });
  }

  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(bcrypt.hashSync(newPassword, 10), session.userId);
  return NextResponse.json({ ok: true });
}
