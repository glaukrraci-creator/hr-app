import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const departments = db
    .prepare(
      `SELECT d.*, (SELECT COUNT(*) FROM employees e WHERE e.department_id = d.id AND e.status = 'active') as employee_count,
        m.full_name as manager_name FROM departments d LEFT JOIN employees m ON m.id = d.manager_employee_id ORDER BY d.name`
    )
    .all();
  return NextResponse.json({ departments });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { name, managerEmployeeId } = await req.json();
  if (!name) return NextResponse.json({ error: "Department name is required." }, { status: 400 });
  try {
    const result = db.prepare("INSERT INTO departments (name, manager_employee_id) VALUES (?, ?)").run(name, managerEmployeeId || null);
    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "A department with that name already exists." }, { status: 409 });
  }
}
