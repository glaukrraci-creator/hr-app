"use client";

import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";

type Announcement = { id: number; title: string; body: string; created_at: string };

export default function WorkerAnnouncementsPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<Announcement[]>([]);
  useEffect(() => { fetch("/api/announcements").then((r) => r.json()).then((d) => setItems(d.announcements || [])); }, []);

  return (
    <div>
      <PageHeader title={t("announcements.title")} subtitle={t("announcements.workerSubtitle")} />
      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id} className="card p-5">
            <div className="flex items-center gap-2 mb-1.5"><Megaphone size={16} className="text-[var(--accent-dark)]" /><p className="font-semibold">{a.title}</p></div>
            <p className="text-sm text-[var(--ink-soft)] whitespace-pre-wrap">{a.body}</p>
            <p className="text-xs text-[var(--ink-faint)] mt-2">{a.created_at}</p>
          </div>
        ))}
        {items.length === 0 && <div className="card p-10 text-center text-[var(--ink-soft)] text-sm">{t("announcements.empty")}</div>}
      </div>
    </div>
  );
}
