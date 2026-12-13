"use client";

import { useEffect, useState, useCallback } from "react";
import { CalendarClock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type LeaveRequest = { id: number; full_name: string; leave_type: string; start_date: string; end_date: string; reason: string | null; status: "pending" | "approved" | "rejected" };

export default function AdminLeavePage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/leave");
    setRequests((await res.json()).requests || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function setStatus(id: number, status: string) {
    await fetch(`/api/leave/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    showToast(t("toast.updated"));
    load();
  }

  return (
    <div>
      <PageHeader title={t("leave.title")} subtitle={t("leave.subtitle")} />
      <div className="space-y-3">
        {requests.map((r) => (
          <div key={r.id} className="card p-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm">{r.full_name}</span>
                <span className={`badge badge-${r.status}`}>{r.status}</span>
                <span className="text-xs text-[var(--ink-soft)] capitalize">{t(`leave.${r.leave_type}` as never)}</span>
              </div>
              <p className="text-sm text-[var(--ink-soft)]">{r.start_date} → {r.end_date}</p>
              {r.reason && <p className="text-sm text-[var(--ink-soft)] mt-1">&quot;{r.reason}&quot;</p>}
            </div>
            {r.status === "pending" && (
              <div className="flex gap-2 shrink-0">
                <button onClick={() => setStatus(r.id, "approved")} className="btn-secondary text-xs py-1.5 px-3">{t("action.approve")}</button>
                <button onClick={() => setStatus(r.id, "rejected")} className="btn-secondary text-xs py-1.5 px-3 text-[var(--danger)]">{t("action.reject")}</button>
              </div>
            )}
          </div>
        ))}
        {requests.length === 0 && (
          <div className="card p-10 text-center text-[var(--ink-soft)] text-sm">
            <CalendarClock className="mx-auto mb-2" size={22} />{t("leave.empty")}
          </div>
        )}
      </div>
    </div>
  );
}
