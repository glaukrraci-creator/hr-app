"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PayrollTrendChart from "@/components/PayrollTrendChart";
import DepartmentPayChart from "@/components/DepartmentPayChart";
import { useLanguage } from "@/components/LanguageProvider";
import { money } from "@/lib/format";

type MonthRow = { month: string; gross: number; deductions: number; net: number };
type DeptRow = { department: string; net: number; stub_count: number };

export default function ReportsPage() {
  const { t } = useLanguage();
  const [byMonth, setByMonth] = useState<MonthRow[]>([]);
  const [byDepartment, setByDepartment] = useState<DeptRow[]>([]);

  useEffect(() => {
    fetch("/api/reports/payroll").then((r) => r.json()).then((d) => {
      setByMonth((d.byMonth || []).slice().reverse());
      setByDepartment(d.byDepartment || []);
    });
  }, []);

  return (
    <div>
      <PageHeader
        title={t("reports.title")} subtitle={t("reports.subtitle")}
        action={<a href="/api/reports/payroll/export" className="btn-primary"><Download size={16} /> {t("reports.exportCsv")}</a>}
      />
      <div className="grid gap-4 lg:grid-cols-2 mb-6">
        <div className="card p-5"><p className="text-sm font-semibold mb-4">{t("reports.byMonth")}</p><PayrollTrendChart data={byMonth.map((m) => ({ month: m.month, net: m.net }))} /></div>
        <div className="card p-5"><p className="text-sm font-semibold mb-4">{t("reports.byDepartment")}</p><DepartmentPayChart data={byDepartment.map((d) => ({ department: d.department, net: d.net }))} /></div>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-left text-[var(--ink-soft)]">
              <th className="px-4 py-3 font-medium">{t("reports.month")}</th>
              <th className="px-4 py-3 font-medium">{t("paystubs.gross")}</th>
              <th className="px-4 py-3 font-medium">{t("paystubs.deductions")}</th>
              <th className="px-4 py-3 font-medium">{t("paystubs.net")}</th>
            </tr>
          </thead>
          <tbody>
            {byMonth.map((m) => (
              <tr key={m.month} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-medium">{m.month}</td>
                <td className="px-4 py-3">{money(m.gross)}</td>
                <td className="px-4 py-3">{money(m.deductions)}</td>
                <td className="px-4 py-3 font-medium">{money(m.net)}</td>
              </tr>
            ))}
            {byMonth.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-[var(--ink-soft)]">{t("paystubs.empty")}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
