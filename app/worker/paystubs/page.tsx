"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { downloadStubPdf } from "@/lib/generateStubPdf";
import { money } from "@/lib/format";

type Stub = { id: number; full_name: string; period_start: string; period_end: string; gross_pay: number; deductions: number; net_pay: number; notes: string | null };

export default function WorkerPayStubsPage() {
  const { t } = useLanguage();
  const [stubs, setStubs] = useState<Stub[]>([]);
  const [companyName, setCompanyName] = useState("HR Portal");

  useEffect(() => {
    fetch("/api/paystubs").then((r) => r.json()).then((d) => setStubs(d.stubs || []));
    fetch("/api/settings").then((r) => r.json()).then((d) => { if (d.settings) setCompanyName(d.settings.company_name); });
  }, []);

  return (
    <div>
      <PageHeader title={t("paystubs.myTitle")} subtitle={t("paystubs.mySubtitle")} />
      <div className="space-y-3">
        {stubs.map((s) => (
          <div key={s.id} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium">{s.period_start} → {s.period_end}</p>
              <div className="flex items-center gap-3">
                <p className="text-lg font-semibold">{money(s.net_pay)}</p>
                <button onClick={() => downloadStubPdf(s, companyName)} className="btn-secondary text-xs py-1.5 px-3">
                  <Download size={13} /> PDF
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm text-[var(--ink-soft)]">
              <p>{t("paystubs.gross")}: {money(s.gross_pay)}</p>
              <p>{t("paystubs.deductions")}: {money(s.deductions)}</p>
            </div>
            {s.notes && <p className="text-xs text-[var(--ink-soft)] mt-2">{s.notes}</p>}
          </div>
        ))}
        {stubs.length === 0 && (
          <div className="card p-8 text-center text-[var(--ink-soft)] text-sm">{t("paystubs.empty")}</div>
        )}
      </div>
    </div>
  );
}
