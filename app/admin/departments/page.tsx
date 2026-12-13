"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Plus, Building2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchInput from "@/components/SearchInput";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Department = { id: number; name: string; manager_employee_id: number | null; manager_name: string | null; employee_count: number };
type Employee = { id: number; full_name: string };

export default function DepartmentsPage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [managerId, setManagerId] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    const [deptRes, empRes] = await Promise.all([fetch("/api/departments"), fetch("/api/employees")]);
    setDepartments((await deptRes.json()).departments || []);
    setEmployees((await empRes.json()).employees || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((d) => d.name.toLowerCase().includes(q));
  }, [departments, query]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/departments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, managerEmployeeId: managerId || null }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || t("errors.couldNotCreateDepartment")); return; }
    setName(""); setManagerId(""); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  async function removeDept(id: number) {
    const ok = await confirmDialog(t("confirm.deleteDepartment"));
    if (!ok) return;
    await fetch(`/api/departments/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("departments.title")}
        subtitle={t("departments.subtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <SearchInput value={query} onChange={setQuery} />
            <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
              {!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("departments.add")}
            </button>
          </div>
        }
      />

      {showForm && (
        <form onSubmit={handleAdd} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="grid-form">
            <div className="space-y-1.5">
              <label className="label">{t("departments.name")}</label>
              <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("departments.manager")}</label>
              <select className="input" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
                <option value="">{t("departments.none")}</option>
                {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary">{t("departments.add")}</button>
        </form>
      )}

      <div className="grid-cards">
        {filtered.map((d) => (
          <div key={d.id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="kpi-icon" style={{ background: "var(--accent-soft)", color: "var(--accent-dark)" }}>
                <Building2 size={20} />
              </div>
              <button onClick={() => removeDept(d.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">
                {t("action.delete")}
              </button>
            </div>
            <p className="font-semibold">{d.name}</p>
            <p className="text-sm text-[var(--ink-soft)] mt-1">{d.employee_count} {t("departments.employeeCount")}</p>
            {d.manager_name && <p className="text-xs text-[var(--ink-soft)] mt-2">{t("departments.managedBy")} {d.manager_name}</p>}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="card p-8 text-center text-[var(--ink-soft)] text-sm grid-wide">
            {query ? t("action.noResults") : t("departments.empty")}
          </div>
        )}
      </div>
    </div>
  );
}
