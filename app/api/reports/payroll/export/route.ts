import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

function csvEscape(value: unknown): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const rows = db
    .prepare(`SELECT e.full_name, COALESCE(d.name, 'Unassigned') as department, p.period_start, p.period_end, p.gross_pay, p.deductions, p.net_pay FROM pay_stubs p JOIN employees e ON e.id = p.employee_id LEFT JOIN departments d ON d.id = e.department_id ORDER BY p.period_start DESC`)
    .all() as Array<{ full_name: string; department: string; period_start: string; period_end: string; gross_pay: number; deductions: number; net_pay: number }>;
  const header = ["Employee", "Department", "Period start", "Period end", "Gross pay", "Deductions", "Net pay"];
  const lines = [header.join(","), ...rows.map((r) => [r.full_name, r.department, r.period_start, r.period_end, r.gross_pay, r.deductions, r.net_pay].map(csvEscape).join(","))];
  return new NextResponse(lines.join("\n"), { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="payroll-report.csv"` } });
}
