import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const url = new URL(req.url);
  const employeeIdParam = url.searchParams.get("employeeId");
  let query = `SELECT p.*, c.name as client_name FROM projects p JOIN clients c ON c.id = p.client_id`;
  const args: (string | number)[] = [];
  const effectiveEmployeeId = session.role === "worker" ? session.employeeId : employeeIdParam;
  if (effectiveEmployeeId) {
    query += ` WHERE p.id IN (SELECT project_id FROM project_assignments WHERE employee_id = ?)`;
    args.push(effectiveEmployeeId as number);
  }
  query += " ORDER BY p.created_at DESC";
  const projects = db.prepare(query).all(...args) as { id: number }[];
  const withAssignees = projects.map((p) => {
    const assignees = db
      .prepare(`SELECT e.id, e.full_name FROM project_assignments pa JOIN employees e ON e.id = pa.employee_id WHERE pa.project_id = ?`)
      .all(p.id);
    return { ...p, assignees };
  });
  return NextResponse.json({ projects: withAssignees });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const body = await req.json();
  const { clientId, name, description, status, startDate, endDate, employeeIds } = body;
  if (!clientId || !name) return NextResponse.json({ error: "Client and project name are required." }, { status: 400 });
  const result = db
    .prepare(`INSERT INTO projects (client_id, name, description, status, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(clientId, name, description || null, ["planned", "active", "completed", "cancelled"].includes(status) ? status : "planned", startDate || null, endDate || null);
  const projectId = result.lastInsertRowid;
  if (Array.isArray(employeeIds) && employeeIds.length > 0) {
    const insertAssignment = db.prepare("INSERT OR IGNORE INTO project_assignments (project_id, employee_id) VALUES (?, ?)");
    employeeIds.forEach((empId: number) => {
      insertAssignment.run(projectId, empId);
      const emp = db.prepare("SELECT user_id, full_name FROM employees WHERE id = ?").get(empId) as
        | { user_id: number; full_name: string } | undefined;
      if (emp) {
        db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
          emp.user_id, "Neuem Projekt zugewiesen", name, "/worker/projects"
        );
      }
    });
  }
  return NextResponse.json({ id: projectId }, { status: 201 });
}
