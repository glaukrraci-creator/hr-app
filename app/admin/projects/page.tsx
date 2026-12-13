"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Plus, Briefcase } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchInput from "@/components/SearchInput";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";
import type { TranslationKey } from "@/lib/translations";

type Project = { id: number; name: string; client_name: string; status: string; start_date: string | null; end_date: string | null; assignees: { id: number; full_name: string }[] };
type Client = { id: number; name: string };
type Employee = { id: number; full_name: string };
const emptyForm = { clientId: "", name: "", description: "", status: "planned", startDate: "", endDate: "" };
const STATUS_STYLES: Record<string, { bg: string; fg: string }> = {
  planned: { bg: "var(--indigo-soft)", fg: "var(--indigo)" },
  active: { bg: "var(--accent-soft)", fg: "var(--accent-dark)" },
  completed: { bg: "var(--accent-soft)", fg: "var(--accent-dark)" },
  cancelled: { bg: "var(--danger-soft)", fg: "var(--danger)" },
};

export default function ProjectsPage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    const [projRes, clientRes, empRes] = await Promise.all([fetch("/api/projects"), fetch("/api/clients"), fetch("/api/employees")]);
    setProjects((await projRes.json()).projects || []);
    setClients((await clientRes.json()).clients || []);
    setEmployees((await empRes.json()).employees || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") === "1") setShowForm(true);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => p.name.toLowerCase().includes(q) || p.client_name.toLowerCase().includes(q));
  }, [projects, query]);

  function toggleEmployee(id: number) {
    setSelectedEmployees((prev) => (prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, employeeIds: selectedEmployees }) });
    const data = await res.json();
    if (!res.ok) { setError(data.error || t("errors.generic")); return; }
    setForm(emptyForm); setSelectedEmployees([]); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  async function removeProject(id: number) {
    const ok = await confirmDialog(t("confirm.deleteProject"));
    if (!ok) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("projects.title")} subtitle={t("projects.subtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <SearchInput value={query} onChange={setQuery} />
            <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
              {!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("projects.new")}
            </button>
          </div>
        }
      />
      {showForm && (
        <form onSubmit={handleCreate} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="grid-form">
            <div className="space-y-1.5">
              <label className="label">{t("projects.client")}</label>
              <select className="input" required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                <option value="">—</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("projects.name")}</label>
              <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("projects.description")}</label>
              <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("projects.status")}</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="planned">{t("projects.status.planned")}</option>
                <option value="active">{t("projects.status.active")}</option>
                <option value="completed">{t("projects.status.completed")}</option>
                <option value="cancelled">{t("projects.status.cancelled")}</option>
              </select>
            </div>
            <div />
            <div className="space-y-1.5">
              <label className="label">{t("projects.startDate")}</label>
              <input className="input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("projects.endDate")}</label>
              <input className="input" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("projects.assignWorkers")}</label>
              <div className="flex flex-wrap gap-2">
                {employees.map((emp) => {
                  const active = selectedEmployees.includes(emp.id);
                  return (
                    <button type="button" key={emp.id} onClick={() => toggleEmployee(emp.id)}
                      className="text-xs font-medium px-3 py-1.5 rounded-full border transition-colors"
                      style={{ background: active ? "var(--accent)" : "white", color: active ? "white" : "var(--ink-soft)", borderColor: active ? "var(--accent)" : "var(--line)" }}>
                      {emp.full_name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <button type="submit" className="btn-primary">{t("projects.create")}</button>
        </form>
      )}
      <div className="grid-cards">
        {filtered.map((p) => {
          const style = STATUS_STYLES[p.status] || STATUS_STYLES.planned;
          return (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="kpi-icon" style={{ background: "var(--accent-soft)", color: "var(--accent-dark)" }}><Briefcase size={20} /></div>
                <button onClick={() => removeProject(p.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">{t("action.delete")}</button>
              </div>
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-[var(--ink-soft)] mt-1">{p.client_name}</p>
              <span className="badge mt-2 inline-block" style={{ background: style.bg, color: style.fg }}>
                {t(`projects.status.${p.status}` as TranslationKey)}
              </span>
              <div className="mt-3 pt-3 border-t border-[var(--line)]">
                <p className="label mb-1.5">{t("projects.assignWorkers")}</p>
                {p.assignees.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {p.assignees.map((a) => <span key={a.id} className="text-xs bg-[var(--bg)] rounded-full px-2.5 py-1">{a.full_name}</span>)}
                  </div>
                ) : <p className="text-xs text-[var(--ink-faint)]">{t("projects.noAssignees")}</p>}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="card p-10 text-center text-[var(--ink-soft)] text-sm grid-wide">
            {query ? t("action.noResults") : t("projects.empty")}
          </div>
        )}
      </div>
    </div>
  );
}
