"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, ListChecks, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchInput from "@/components/SearchInput";
import { PriorityBadge } from "@/components/TaskBadges";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Task = { id: number; full_name: string; title: string; status: string; priority: string; due_date: string | null };
type Employee = { id: number; full_name: string };
const emptyForm = { employeeId: "", title: "", description: "", dueDate: "", priority: "medium" };

export default function AdminTasksPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [checklist, setChecklist] = useState<string[]>([]);
  const [checklistInput, setChecklistInput] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    const [taskRes, empRes] = await Promise.all([fetch("/api/tasks"), fetch("/api/employees")]);
    setTasks((await taskRes.json()).tasks || []);
    setEmployees((await empRes.json()).employees || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") === "1") setShowForm(true);
  }, []);

  function addChecklistItem() {
    if (checklistInput.trim()) { setChecklist([...checklist, checklistInput.trim()]); setChecklistInput(""); }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, checklist }) });
    const data = await res.json();
    if (!res.ok) { setError(data.error || t("errors.generic")); return; }
    setForm(emptyForm); setChecklist([]); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  const filteredTasks = tasks.filter((task) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return task.title.toLowerCase().includes(q) || task.full_name.toLowerCase().includes(q);
  });

  const columns = [
    { key: "pending", tasks: filteredTasks.filter((t) => t.status === "pending") },
    { key: "accepted", tasks: filteredTasks.filter((t) => t.status === "accepted") },
    { key: "in_progress", tasks: filteredTasks.filter((t) => t.status === "in_progress") },
    { key: "completed", tasks: filteredTasks.filter((t) => t.status === "completed") },
  ];

  return (
    <div>
      <PageHeader
        title={t("tasks.title")} subtitle={t("tasks.adminSubtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <SearchInput value={query} onChange={setQuery} />
            <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>{!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("tasks.new")}</button>
          </div>
        }
      />
      {showForm && (
        <form onSubmit={handleCreate} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="grid-form">
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("tasks.assignTo")}</label>
              <select className="input" required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                <option value="">—</option>
                {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("tasks.taskTitle")}</label>
              <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("tasks.description")}</label>
              <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("tasks.dueDate")}</label>
              <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("tasks.priority")}</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">{t("tasks.priority.low")}</option>
                <option value="medium">{t("tasks.priority.medium")}</option>
                <option value="high">{t("tasks.priority.high")}</option>
              </select>
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("tasks.checklist")}</label>
              <div className="flex gap-2">
                <input className="input" value={checklistInput} onChange={(e) => setChecklistInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addChecklistItem(); } }} />
                <button type="button" onClick={addChecklistItem} className="btn-secondary shrink-0">{t("tasks.addStep")}</button>
              </div>
              {checklist.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {checklist.map((item, i) => (
                    <li key={i} className="flex items-center justify-between text-sm bg-[var(--bg)] rounded px-3 py-1.5">
                      {item}
                      <button type="button" onClick={() => setChecklist(checklist.filter((_, idx) => idx !== i))}><X size={14} className="text-[var(--ink-soft)]" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <button type="submit" className="btn-primary">{t("tasks.create")}</button>
        </form>
      )}
      <div className="grid-board">
        {columns.map((col) => (
          <div key={col.key}>
            <div className="flex items-center gap-2 mb-3">
              <p className="text-sm font-semibold">{t(`tasks.status.${col.key}` as never)}</p>
              <span className="text-xs text-[var(--ink-soft)]">({col.tasks.length})</span>
            </div>
            <div className="space-y-2">
              {col.tasks.map((task) => (
                <Link key={task.id} href={`/admin/tasks/${task.id}`} className="card p-3.5 block hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium mb-1.5">{task.title}</p>
                  <p className="text-xs text-[var(--ink-soft)] mb-2">{task.full_name}</p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <PriorityBadge priority={task.priority} />
                    {task.due_date && <span className="text-[11px] text-[var(--ink-faint)]">{task.due_date}</span>}
                  </div>
                </Link>
              ))}
              {col.tasks.length === 0 && <div className="text-xs text-[var(--ink-faint)] text-center py-6 border border-dashed border-[var(--line)] rounded-lg">—</div>}
            </div>
          </div>
        ))}
      </div>
      {tasks.length === 0 && <div className="card p-10 text-center text-[var(--ink-soft)] text-sm mt-4"><ListChecks className="mx-auto mb-2" size={22} />{t("tasks.empty")}</div>}
    </div>
  );
}
