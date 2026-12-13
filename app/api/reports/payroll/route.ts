import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const byMonth = db
    .prepare(`SELECT strftime('%Y-%m', period_start) as month, SUM(gross_pay) as gross, SUM(deductions) as deductions, SUM(net_pay) as net FROM pay_stubs GROUP BY month ORDER BY month DESC LIMIT 12`)
    .all();
  const byDepartment = db
    .prepare(`SELECT COALESCE(d.name, 'Unassigned') as department, SUM(p.net_pay) as net, COUNT(*) as stub_count FROM pay_stubs p JOIN employees e ON e.id = p.employee_id LEFT JOIN departments d ON d.id = e.department_id GROUP BY department ORDER BY net DESC`)
    .all();
  return NextResponse.json({ byMonth, byDepartment });
}
