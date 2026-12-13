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
  if (session.role === "worker" && session.employeeId !== Number(id)) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const employee = db
    .prepare(
      `SELECT e.*, u.email, d.name as department_name FROM employees e
       JOIN users u ON u.id = e.user_id
       LEFT JOIN departments d ON d.id = e.department_id
       WHERE e.id = ?`
    )
    .get(id);
  if (!employee) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ employee });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json();
  const { fullName, jobTitle, departmentId, payType, payRate, status, startDate, photoData } = body;

  if (photoData !== undefined) {
    db.prepare(
      `UPDATE employees SET full_name = ?, job_title = ?, department_id = ?, pay_type = ?,
       pay_rate = ?, status = ?, start_date = ?, photo_data = ? WHERE id = ?`
    ).run(
      fullName, jobTitle || null, departmentId || null,
      payType === "hourly" ? "hourly" : "salary", payRate || 0,
      status === "inactive" ? "inactive" : "active", startDate || null, photoData || null, id
    );
  } else {
    db.prepare(
      `UPDATE employees SET full_name = ?, job_title = ?, department_id = ?, pay_type = ?,
       pay_rate = ?, status = ?, start_date = ? WHERE id = ?`
    ).run(
      fullName, jobTitle || null, departmentId || null,
      payType === "hourly" ? "hourly" : "salary", payRate || 0,
      status === "inactive" ? "inactive" : "active", startDate || null, id
    );
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const { id } = await params;
  const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(id) as
    | { user_id: number }
    | undefined;
  if (emp) db.prepare("DELETE FROM users WHERE id = ?").run(emp.user_id);
  return NextResponse.json({ ok: true });
}
