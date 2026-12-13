"use client";

import { useEffect, useState } from "react";
import { FileText, Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";

type Doc = { id: number; title: string; file_name: string; created_at: string };

export default function WorkerDocumentsPage() {
  const { t } = useLanguage();
  const [docs, setDocs] = useState<Doc[]>([]);
  useEffect(() => { fetch("/api/documents").then((r) => r.json()).then((d) => setDocs(d.documents || [])); }, []);

  async function downloadDoc(id: number, fileName: string) {
    const res = await fetch(`/api/documents/${id}`);
    const data = await res.json();
    const link = document.createElement("a");
    link.href = `data:${data.document.mime_type};base64,${data.document.file_data}`;
    link.download = fileName;
    link.click();
  }

  return (
    <div>
      <PageHeader title={t("documents.myTitle")} subtitle={t("documents.mySubtitle")} />
      <div className="space-y-3">
        {docs.map((d) => (
          <div key={d.id} className="card p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="kpi-icon" style={{ background: "var(--indigo-soft)", color: "var(--indigo)" }}><FileText size={18} /></div>
              <div><p className="font-medium text-sm">{d.title}</p><p className="text-xs text-[var(--ink-soft)]">{d.created_at}</p></div>
            </div>
            <button onClick={() => downloadDoc(d.id, d.file_name)} className="btn-secondary text-xs py-1.5 px-3"><Download size={14} /> {t("action.download")}</button>
          </div>
        ))}
        {docs.length === 0 && <div className="card p-10 text-center text-[var(--ink-soft)] text-sm">{t("documents.empty")}</div>}
      </div>
    </div>
  );
}
