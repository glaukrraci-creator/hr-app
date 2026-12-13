"use client";

import { useEffect, useState } from "react";
import { Briefcase } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import type { TranslationKey } from "@/lib/translations";

type Project = { id: number; name: string; client_name: string; status: string; description: string | null };
const STATUS_STYLES: Record<string, { bg: string; fg: string }> = {
  planned: { bg: "var(--indigo-soft)", fg: "var(--indigo)" },
  active: { bg: "var(--accent-soft)", fg: "var(--accent-dark)" },
  completed: { bg: "var(--accent-soft)", fg: "var(--accent-dark)" },
  cancelled: { bg: "var(--danger-soft)", fg: "var(--danger)" },
};

export default function WorkerProjectsPage() {
  const { t } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => { fetch("/api/projects").then((r) => r.json()).then((d) => setProjects(d.projects || [])); }, []);
  return (
    <div>
      <PageHeader title={t("projects.myTitle")} subtitle={t("projects.mySubtitle")} />
      <div className="space-y-3">
        {projects.map((p) => {
          const style = STATUS_STYLES[p.status] || STATUS_STYLES.planned;
          return (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between mb-1.5">
                <div><p className="font-semibold">{p.name}</p><p className="text-sm text-[var(--ink-soft)]">{p.client_name}</p></div>
                <span className="badge" style={{ background: style.bg, color: style.fg }}>{t(`projects.status.${p.status}` as TranslationKey)}</span>
              </div>
              {p.description && <p className="text-sm text-[var(--ink)] mt-2">{p.description}</p>}
            </div>
          );
        })}
        {projects.length === 0 && (
          <div className="card p-10 text-center text-[var(--ink-soft)] text-sm">
            <Briefcase className="mx-auto mb-2" size={22} />{t("projects.empty")}
          </div>
        )}
      </div>
    </div>
  );
}
