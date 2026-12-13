import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });

  const user = db.prepare("SELECT id, email, role FROM users WHERE id = ?").get(session.userId) as
    | { id: number; email: string; role: string }
    | undefined;

  if (!user) return NextResponse.json({ user: null });

  let employee = null;
  if (session.employeeId) {
    employee = db.prepare("SELECT * FROM employees WHERE id = ?").get(session.employeeId);
  }

  return NextResponse.json({ user, employee });
}
