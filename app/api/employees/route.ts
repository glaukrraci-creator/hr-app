import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const employees = db
    .prepare(
      `SELECT e.*, u.email, d.name as department_name FROM employees e
       JOIN users u ON u.id = e.user_id
       LEFT JOIN departments d ON d.id = e.department_id
       ORDER BY e.created_at DESC`
    )
    .all();
  return NextResponse.json({ employees });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const body = await req.json();
  const { email, password, fullName, jobTitle, departmentId, payType, payRate, startDate, photoData } = body;

  if (!email || !password || !fullName) {
    return NextResponse.json({ error: "Email, password, and full name are required." }, { status: 400 });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  }

  const hash = bcrypt.hashSync(password, 10);
  const userResult = db
    .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'worker')")
    .run(email, hash);

  const empResult = db
    .prepare(
      `INSERT INTO employees (user_id, full_name, job_title, department_id, pay_type, pay_rate, start_date, photo_data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userResult.lastInsertRowid,
      fullName,
      jobTitle || null,
      departmentId || null,
      payType === "hourly" ? "hourly" : "salary",
      payRate || 0,
      startDate || null,
      photoData || null
    );

  const newUserId = userResult.lastInsertRowid;
  db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
    newUserId,
    "Willkommen im Team",
    "Ihr Konto wurde erstellt. Viel Erfolg!",
    "/worker"
  );

  return NextResponse.json({ id: empResult.lastInsertRowid }, { status: 201 });
}
