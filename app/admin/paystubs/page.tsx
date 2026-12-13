"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Plus, Wallet, Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchInput from "@/components/SearchInput";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";
import { downloadStubPdf } from "@/lib/generateStubPdf";
import { money, currencySymbol } from "@/lib/format";

type Employee = { id: number; full_name: string; pay_type: string; pay_rate: number };
type Stub = { id: number; full_name: string; period_start: string; period_end: string; gross_pay: number; deductions: number; net_pay: number; notes: string | null };
const emptyForm = { employeeId: "", periodStart: "", periodEnd: "", grossPay: "", deductions: "", notes: "" };

export default function PayStubsPage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [stubs, setStubs] = useState<Stub[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [companyName, setCompanyName] = useState("HR Portal");

  const load = useCallback(async () => {
    const [stubsRes, empRes, settingsRes] = await Promise.all([fetch("/api/paystubs"), fetch("/api/employees"), fetch("/api/settings")]);
    setStubs((await stubsRes.json()).stubs || []);
    setEmployees((await empRes.json()).employees || []);
    const settingsData = await settingsRes.json();
    if (settingsData.settings) setCompanyName(settingsData.settings.company_name);
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") === "1") setShowForm(true);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stubs;
    return stubs.filter((s) => s.full_name.toLowerCase().includes(q));
  }, [stubs, query]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/paystubs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || t("errors.couldNotCreatePaystub")); return; }
    setForm(emptyForm); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  async function removeStub(id: number) {
    const ok = await confirmDialog(t("confirm.deletePaystub"));
    if (!ok) return;
    await fetch(`/api/paystubs/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("paystubs.title")} subtitle={t("paystubs.subtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <SearchInput value={query} onChange={setQuery} />
            <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
              {!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("paystubs.new")}
            </button>
          </div>
        }
      />
      {showForm && (
        <form onSubmit={handleAdd} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="grid-form">
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("paystubs.employee")}</label>
              <select className="input" required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                <option value="">—</option>
                {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("paystubs.periodStart")}</label>
              <input className="input" type="date" required value={form.periodStart} onChange={(e) => setForm({ ...form, periodStart: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("paystubs.periodEnd")}</label>
              <input className="input" type="date" required value={form.periodEnd} onChange={(e) => setForm({ ...form, periodEnd: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("paystubs.gross")} ({currencySymbol})</label>
              <input className="input" type="number" step="0.01" required value={form.grossPay} onChange={(e) => setForm({ ...form, grossPay: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("paystubs.deductions")} ({currencySymbol})</label>
              <input className="input" type="number" step="0.01" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("paystubs.notes")}</label>
              <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? "…" : t("paystubs.new")}</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-left text-[var(--ink-soft)]">
              <th className="px-4 py-3 font-medium">{t("paystubs.employee")}</th>
              <th className="px-4 py-3 font-medium">{t("paystubs.period")}</th>
              <th className="px-4 py-3 font-medium">{t("paystubs.gross")}</th>
              <th className="px-4 py-3 font-medium">{t("paystubs.deductions")}</th>
              <th className="px-4 py-3 font-medium">{t("paystubs.net")}</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-medium">{s.full_name}</td>
                <td className="px-4 py-3">{s.period_start} → {s.period_end}</td>
                <td className="px-4 py-3">{money(s.gross_pay)}</td>
                <td className="px-4 py-3">{money(s.deductions)}</td>
                <td className="px-4 py-3 font-medium">{money(s.net_pay)}</td>
                <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                  <button onClick={() => downloadStubPdf(s, companyName)} className="text-xs font-medium text-[var(--accent-dark)] hover:underline inline-flex items-center gap-1">
                    <Download size={13} /> PDF
                  </button>
                  <button onClick={() => removeStub(s.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">{t("action.delete")}</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[var(--ink-soft)]">
                  <Wallet className="mx-auto mb-2" size={22} />
                  {query ? t("action.noResults") : t("paystubs.empty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
