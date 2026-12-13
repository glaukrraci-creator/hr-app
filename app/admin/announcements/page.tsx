"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Megaphone } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Announcement = { id: number; title: string; body: string; author: string; created_at: string };

export default function AdminAnnouncementsPage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [items, setItems] = useState<Announcement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/announcements");
    setItems((await res.json()).announcements || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/announcements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, body }) });
    setTitle(""); setBody(""); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  async function removeItem(id: number) {
    const ok = await confirmDialog(t("confirm.deleteAnnouncement"));
    if (!ok) return;
    await fetch(`/api/announcements/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("announcements.title")} subtitle={t("announcements.subtitle")}
        action={<button className="btn-primary" onClick={() => setShowForm((s) => !s)}>{!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("announcements.new")}</button>}
      />
      {showForm && (
        <form onSubmit={handlePost} className="card p-5 mb-6 space-y-4">
          <div className="space-y-1.5"><label className="label">{t("announcements.messageTitle")}</label><input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="space-y-1.5"><label className="label">{t("announcements.message")}</label><textarea className="input" rows={4} required value={body} onChange={(e) => setBody(e.target.value)} /></div>
          <button type="submit" className="btn-primary">{t("announcements.post")}</button>
        </form>
      )}
      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id} className="card p-5">
            <div className="flex items-start justify-between mb-1.5">
              <div className="flex items-center gap-2"><Megaphone size={16} className="text-[var(--accent-dark)]" /><p className="font-semibold">{a.title}</p></div>
              <button onClick={() => removeItem(a.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">{t("action.delete")}</button>
            </div>
            <p className="text-sm text-[var(--ink-soft)] whitespace-pre-wrap">{a.body}</p>
            <p className="text-xs text-[var(--ink-faint)] mt-2">{a.created_at}</p>
          </div>
        ))}
        {items.length === 0 && <div className="card p-10 text-center text-[var(--ink-soft)] text-sm">{t("announcements.empty")}</div>}
      </div>
    </div>
  );
}
