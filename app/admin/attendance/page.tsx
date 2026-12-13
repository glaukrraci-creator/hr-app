"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Record = { id: number; full_name: string; date: string; clock_in: string | null; clock_out: string | null; hours: number | null };
type Employee = { id: number; full_name: string };
const emptyForm = { employeeId: "", date: "", clockIn: "", clockOut: "", hours: "" };

export default function AdminAttendancePage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [records, setRecords] = useState<Record[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    const [recRes, empRes] = await Promise.all([fetch("/api/attendance"), fetch("/api/employees")]);
    setRecords((await recRes.json()).records || []);
    setEmployees((await empRes.json()).employees || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/attendance", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "manual", employeeId: form.employeeId, date: form.date, clockIn: form.clockIn || null, clockOut: form.clockOut || null, hours: form.hours ? Number(form.hours) : null }),
    });
    setForm(emptyForm); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  async function removeRecord(id: number) {
    const ok = await confirmDialog("Delete this record?");
    if (!ok) return;
    await fetch(`/api/attendance/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("attendance.title")} subtitle={t("attendance.subtitle")}
        action={<button className="btn-primary" onClick={() => setShowForm((s) => !s)}>{!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("attendance.addManual")}</button>}
      />
      {showForm && (
        <form onSubmit={handleAdd} className="card p-5 mb-6 space-y-4">
          <div className="grid-form">
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("paystubs.employee")}</label>
              <select className="input" required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                <option value="">—</option>
                {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("attendance.date")}</label>
              <input className="input" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("attendance.hours")}</label>
              <input className="input" type="number" step="0.25" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-primary">{t("action.save")}</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-left text-[var(--ink-soft)]">
              <th className="px-4 py-3 font-medium">{t("paystubs.employee")}</th>
              <th className="px-4 py-3 font-medium">{t("attendance.date")}</th>
              <th className="px-4 py-3 font-medium">{t("attendance.clockIn")}</th>
              <th className="px-4 py-3 font-medium">{t("attendance.clockOut")}</th>
              <th className="px-4 py-3 font-medium">{t("attendance.hours")}</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-medium">{r.full_name}</td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.clock_in ? new Date(r.clock_in).toLocaleTimeString() : "—"}</td>
                <td className="px-4 py-3">{r.clock_out ? new Date(r.clock_out).toLocaleTimeString() : "—"}</td>
                <td className="px-4 py-3">{r.hours ?? "—"}</td>
                <td className="px-4 py-3 text-right"><button onClick={() => removeRecord(r.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">{t("action.delete")}</button></td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-[var(--ink-soft)]"><Clock className="mx-auto mb-2" size={22} />{t("attendance.empty")}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
