"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Plus, Contact } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SearchInput from "@/components/SearchInput";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Client = { id: number; name: string; contact_person: string | null; email: string | null; phone: string | null; address: string | null; project_count: number };
const emptyForm = { name: "", contactPerson: "", email: "", phone: "", address: "", notes: "" };

export default function ClientsPage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/clients");
    setClients((await res.json()).clients || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) => c.name.toLowerCase().includes(q) || (c.contact_person || "").toLowerCase().includes(q));
  }, [clients, query]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/clients", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setError(data.error || t("errors.generic")); return; }
    setForm(emptyForm); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  async function removeClient(id: number) {
    const ok = await confirmDialog(t("confirm.deleteClient"));
    if (!ok) return;
    await fetch(`/api/clients/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("clients.title")} subtitle={t("clients.subtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <SearchInput value={query} onChange={setQuery} />
            <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
              {!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("clients.add")}
            </button>
          </div>
        }
      />
      {showForm && (
        <form onSubmit={handleAdd} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="grid-form">
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("clients.name")}</label>
              <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("clients.contactPerson")}</label>
              <input className="input" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("clients.phone")}</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("clients.email")}</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("clients.address")}</label>
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("clients.notes")}</label>
              <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-primary">{t("clients.add")}</button>
        </form>
      )}
      <div className="grid-cards">
        {filtered.map((c) => (
          <div key={c.id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="kpi-icon" style={{ background: "var(--indigo-soft)", color: "var(--indigo)" }}><Contact size={20} /></div>
              <button onClick={() => removeClient(c.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">{t("action.delete")}</button>
            </div>
            <p className="font-semibold">{c.name}</p>
            {c.contact_person && <p className="text-sm text-[var(--ink-soft)] mt-1">{c.contact_person}</p>}
            {c.phone && <p className="text-xs text-[var(--ink-soft)] mt-1">{c.phone}</p>}
            {c.email && <p className="text-xs text-[var(--ink-soft)]">{c.email}</p>}
            <p className="text-xs text-[var(--ink-faint)] mt-2">{c.project_count} {t("clients.projectCount")}</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="card p-10 text-center text-[var(--ink-soft)] text-sm grid-wide">
            {query ? t("action.noResults") : t("clients.empty")}
          </div>
        )}
      </div>
    </div>
  );
}
