import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const settings = db.prepare("SELECT * FROM company_settings WHERE id = 1").get();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  const { companyName, logoData } = await req.json();
  db.prepare("UPDATE company_settings SET company_name = ?, logo_data = ? WHERE id = 1").run(
    companyName || "HR Portal",
    logoData || null
  );
  return NextResponse.json({ ok: true });
}
