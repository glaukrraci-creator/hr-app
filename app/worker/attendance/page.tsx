"use client";

import { useEffect, useState, useCallback } from "react";
import { Clock, LogIn, LogOut } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Record = { id: number; date: string; clock_in: string | null; clock_out: string | null; hours: number | null };

export default function WorkerAttendancePage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/attendance");
    setRecords((await res.json()).records || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const today = new Date().toISOString().slice(0, 10);
  const todayRecord = records.find((r) => r.date === today && !r.clock_out);
  const clockedIn = !!todayRecord;

  async function handleClock(action: "clock_in" | "clock_out") {
    setLoading(true);
    const res = await fetch("/api/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { showToast(data.error || t("errors.generic"), "error"); return; }
    showToast(t("toast.updated"));
    load();
  }

  return (
    <div>
      <PageHeader title={t("attendance.title")} subtitle={t("attendance.mySubtitle")} />
      <div className="card p-6 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="kpi-icon" style={{ background: "var(--accent-soft)", color: "var(--accent-dark)" }}><Clock size={22} /></div>
          <div>
            <p className="font-semibold">{clockedIn ? t("attendance.clockedIn") : t("attendance.clockedOut")}</p>
            <p className="text-sm text-[var(--ink-soft)]">{clockedIn ? `${t("attendance.since")} ${new Date(todayRecord!.clock_in!).toLocaleTimeString()}` : t("attendance.ready")}</p>
          </div>
        </div>
        {clockedIn ? (
          <button disabled={loading} onClick={() => handleClock("clock_out")} className="btn-secondary"><LogOut size={16} /> {t("attendance.clockOut")}</button>
        ) : (
          <button disabled={loading} onClick={() => handleClock("clock_in")} className="btn-primary"><LogIn size={16} /> {t("attendance.clockIn")}</button>
        )}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-left text-[var(--ink-soft)]">
              <th className="px-4 py-3 font-medium">{t("attendance.date")}</th>
              <th className="px-4 py-3 font-medium">{t("attendance.clockIn")}</th>
              <th className="px-4 py-3 font-medium">{t("attendance.clockOut")}</th>
              <th className="px-4 py-3 font-medium">{t("attendance.hours")}</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">{r.clock_in ? new Date(r.clock_in).toLocaleTimeString() : "—"}</td>
                <td className="px-4 py-3">{r.clock_out ? new Date(r.clock_out).toLocaleTimeString() : "—"}</td>
                <td className="px-4 py-3">{r.hours ?? "—"}</td>
              </tr>
            ))}
            {records.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-[var(--ink-soft)]">{t("attendance.empty")}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
