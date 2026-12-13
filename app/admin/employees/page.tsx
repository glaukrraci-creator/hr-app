"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchInput from "@/components/SearchInput";
import Avatar from "@/components/Avatar";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";
import { money } from "@/lib/format";

type Employee = {
  id: number;
  email: string;
  full_name: string;
  job_title: string | null;
  department_id: number | null;
  department_name: string | null;
  pay_type: "salary" | "hourly";
  pay_rate: number;
  status: "active" | "inactive";
  start_date: string | null;
  photo_data: string | null;
};
type Department = { id: number; name: string };

const emptyForm = {
  email: "", password: "", fullName: "", jobTitle: "", departmentId: "",
  payType: "salary", payRate: "", startDate: "",
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function EmployeesPage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [empRes, deptRes] = await Promise.all([fetch("/api/employees"), fetch("/api/departments")]);
    setEmployees((await empRes.json()).employees || []);
    setDepartments((await deptRes.json()).departments || []);
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") === "1") setShowForm(true);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.full_name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.job_title || "").toLowerCase().includes(q) ||
        (e.department_name || "").toLowerCase().includes(q)
    );
  }, [employees, query]);

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setPhotoPreview(base64);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, photoData: photoPreview }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || t("errors.couldNotAddEmployee"));
      return;
    }
    setForm(emptyForm);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  async function toggleStatus(emp: Employee) {
    await fetch(`/api/employees/${emp.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: emp.full_name, jobTitle: emp.job_title, departmentId: emp.department_id,
        payType: emp.pay_type, payRate: emp.pay_rate, startDate: emp.start_date,
        status: emp.status === "active" ? "inactive" : "active",
      }),
    });
    showToast(t("toast.updated"));
    load();
  }

  async function removeEmployee(id: number) {
    const ok = await confirmDialog(t("confirm.deleteEmployee"));
    if (!ok) return;
    await fetch(`/api/employees/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("employees.title")}
        subtitle={t("employees.subtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <SearchInput value={query} onChange={setQuery} />
            <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
              {!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("employees.add")}
            </button>
          </div>
        }
      />

      {showForm && (
        <form onSubmit={handleAdd} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="flex items-center gap-3">
            <Avatar photoData={photoPreview} name={form.fullName} size={56} />
            <div className="space-y-1.5">
              <label className="label">{t("employees.photo")}</label>
              <input ref={fileInputRef} className="input" type="file" accept="image/*" onChange={handlePhotoChange} />
            </div>
          </div>
          <div className="grid-form">
            <div className="space-y-1.5">
              <label className="label">{t("employees.fullName")}</label>
              <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("employees.loginEmail")}</label>
              <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("employees.tempPassword")}</label>
              <input className="input" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("employees.jobTitle")}</label>
              <input className="input" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("employees.department")}</label>
              <select className="input" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                <option value="">{t("employees.unassigned")}</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("employees.startDate")}</label>
              <input className="input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("employees.payType")}</label>
              <select className="input" value={form.payType} onChange={(e) => setForm({ ...form, payType: e.target.value })}>
                <option value="salary">{t("employees.salary")}</option>
                <option value="hourly">{t("employees.hourly")}</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label">{form.payType === "hourly" ? t("employees.rateHourly") : t("employees.ratePeriod")}</label>
              <input className="input" type="number" step="0.01" value={form.payRate} onChange={(e) => setForm({ ...form, payRate: e.target.value })} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "…" : t("employees.add")}
          </button>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-left text-[var(--ink-soft)]">
              <th className="px-4 py-3 font-medium">{t("employees.colName")}</th>
              <th className="px-4 py-3 font-medium">{t("employees.colTitle")}</th>
              <th className="px-4 py-3 font-medium">{t("employees.department")}</th>
              <th className="px-4 py-3 font-medium">{t("employees.colPay")}</th>
              <th className="px-4 py-3 font-medium">{t("employees.status")}</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp) => (
              <tr key={emp.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar photoData={emp.photo_data} name={emp.full_name} size={32} />
                    <div>
                      <div className="font-medium">{emp.full_name}</div>
                      <div className="text-xs text-[var(--ink-soft)]">{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{emp.job_title || "—"}</td>
                <td className="px-4 py-3">{emp.department_name || "—"}</td>
                <td className="px-4 py-3">{money(emp.pay_rate)} {emp.pay_type === "hourly" ? t("employees.perHour") : t("employees.perPeriod")}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${emp.status === "active" ? "badge-active" : "badge-inactive"}`}>
                    {emp.status === "active" ? t("employees.active") : t("employees.inactive")}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button onClick={() => toggleStatus(emp)} className="text-xs font-medium text-[var(--accent-dark)] hover:underline">
                    {emp.status === "active" ? t("employees.deactivate") : t("employees.activate")}
                  </button>
                  <button onClick={() => removeEmployee(emp.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">
                    {t("employees.remove")}
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--ink-soft)]">
                  {query ? t("action.noResults") : t("employees.empty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
