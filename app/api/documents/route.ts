import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const url = new URL(req.url);
  const employeeIdParam = url.searchParams.get("employeeId");
  let query = `SELECT id, employee_id, title, file_name, mime_type, uploaded_by, created_at FROM documents`;
  const args: (string | number)[] = [];
  if (session.role === "worker") { query += " WHERE employee_id = ?"; args.push(session.employeeId!); }
  else if (employeeIdParam) { query += " WHERE employee_id = ?"; args.push(Number(employeeIdParam)); }
  query += " ORDER BY created_at DESC";
  const documents = db.prepare(query).all(...args);
  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const body = await req.json();
  const { employeeId, title, fileName, mimeType, fileData } = body;
  if (!employeeId || !title || !fileName || !fileData) return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  if (fileData.length > 8_000_000) return NextResponse.json({ error: "File is too large (max ~5MB)." }, { status: 413 });
  const result = db
    .prepare(`INSERT INTO documents (employee_id, title, file_name, mime_type, file_data, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(employeeId, title, fileName, mimeType || "application/octet-stream", fileData, "admin");

  const emp = db.prepare("SELECT user_id FROM employees WHERE id = ?").get(employeeId) as { user_id: number } | undefined;
  if (emp) {
    db.prepare("INSERT INTO notifications (user_id, title, body, link) VALUES (?, ?, ?, ?)").run(
      emp.user_id, "Neues Dokument", title, "/worker/documents"
    );
  }
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
