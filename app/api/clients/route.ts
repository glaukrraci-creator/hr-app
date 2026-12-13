import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const clients = db
    .prepare(`SELECT c.*, (SELECT COUNT(*) FROM projects p WHERE p.client_id = c.id) as project_count FROM clients c ORDER BY c.name`)
    .all();
  return NextResponse.json({ clients });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { name, contactPerson, email, phone, address, notes } = await req.json();
  if (!name) return NextResponse.json({ error: "Client name is required." }, { status: 400 });
  const result = db
    .prepare(`INSERT INTO clients (name, contact_person, email, phone, address, notes) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(name, contactPerson || null, email || null, phone || null, address || null, notes || null);
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
