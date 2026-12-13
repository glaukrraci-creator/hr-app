"use client";

import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type LeaveRequest = { id: number; leave_type: string; start_date: string; end_date: string; reason: string | null; status: "pending" | "approved" | "rejected" };
const emptyForm = { leaveType: "vacation", startDate: "", endDate: "", reason: "" };

export default function WorkerLeavePage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/leave");
    setRequests((await res.json()).requests || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/leave", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || t("errors.couldNotSubmitRequest")); return; }
    setForm(emptyForm);
    showToast(t("toast.created"));
    load();
  }

  return (
    <div>
      <PageHeader title={t("leave.myTitle")} subtitle={t("leave.mySubtitle")} />
      <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-4">
        {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
        <div className="grid-form">
          <div className="space-y-1.5">
            <label className="label">{t("leave.type")}</label>
            <select className="input" value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })}>
              <option value="vacation">{t("leave.vacation")}</option>
              <option value="sick">{t("leave.sick")}</option>
              <option value="unpaid">{t("leave.unpaid")}</option>
              <option value="other">{t("leave.other")}</option>
            </select>
          </div>
          <div />
          <div className="space-y-1.5">
            <label className="label">{t("leave.startDate")}</label>
            <input className="input" type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <label className="label">{t("leave.endDate")}</label>
            <input className="input" type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <div className="space-y-1.5 form-wide">
            <label className="label">{t("leave.reason")}</label>
            <input className="input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary">{loading ? "…" : t("leave.submit")}</button>
      </form>
      <div className="space-y-3">
        {requests.map((r) => (
          <div key={r.id} className="card p-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium capitalize">{t(`leave.${r.leave_type}` as never)}</span>
                <span className={`badge badge-${r.status}`}>{r.status}</span>
              </div>
              <p className="text-sm text-[var(--ink-soft)]">{r.start_date} → {r.end_date}</p>
            </div>
          </div>
        ))}
        {requests.length === 0 && <div className="card p-8 text-center text-[var(--ink-soft)] text-sm">{t("leave.empty")}</div>}
      </div>
    </div>
  );
}
