"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, LogIn, LogOut, Wallet, CalendarClock, Star, Clock } from "lucide-react";
import Avatar from "@/components/Avatar";
import { TaskStatusBadge, PriorityBadge } from "@/components/TaskBadges";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";
import { money } from "@/lib/format";
import { fmtDate } from "@/lib/format";

type Task = { id: number; title: string; status: string; priority: string; due_date: string | null };
type Data = {
  employee: { full_name: string; job_title: string | null; photo_data: string | null; department_name: string | null };
  latestStub: { net_pay: number; period_end: string } | null;
  pendingLeave: number;
  latestReview: { rating: number; review_period: string } | null;
  monthHours: number;
  openClock: { id: number; clock_in: string } | null;
  tasks: Task[];
  announcements: { id: number; title: string; body: string }[];
};

const time = (iso: string) => new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

export default function WorkerOverview() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [data, setData] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetch("/api/worker/overview").then((r) => r.json()).then(setData);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function clock(action: "clock_in" | "clock_out") {
    setBusy(true);
    const res = await fetch("/api/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    setBusy(false);
    if (!res.ok) { showToast(t("errors.generic"), "error"); return; }
    showToast(t("toast.updated"));
    load();
  }

  async function taskAction(id: number, action: string) {
    const res = await fetch(`/api/tasks/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    if (res.ok) showToast(t("toast.updated"));
    load();
  }

  if (!data) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-14 w-80 rounded-md bg-[var(--line)]" />
        <div className="h-36 rounded-[10px] bg-[var(--line)]" />
        <div className="h-56 rounded-[10px] bg-[var(--line)]" />
      </div>
    );
  }

  const { employee } = data;
  const firstName = employee.full_name.split(" ")[0];
  const hour = new Date().getHours();
  const greeting = hour < 11 ? t("dash.morning") : hour < 18 ? t("dash.day") : t("dash.evening");
  const clockedIn = !!data.openClock;

  const facts = [
    { icon: Wallet, label: t("dash.latestPay"), value: data.latestStub ? money(data.latestStub.net_pay) : "—" },
    { icon: Clock, label: t("dash.hoursMonth"), value: data.monthHours.toFixed(1) },
    { icon: CalendarClock, label: t("dash.pendingLeave"), value: String(data.pendingLeave) },
    { icon: Star, label: t("overview.latestRating"), value: data.latestReview ? `${data.latestReview.rating} / 5` : "—" },
  ];

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Avatar photoData={employee.photo_data} name={employee.full_name} size={56} />
        <div className="min-w-0">
          <h1 className="text-[28px] leading-tight">{greeting}, {firstName}</h1>
          <p className="text-sm text-[var(--ink-soft)]">
            {[employee.job_title, employee.department_name].filter(Boolean).join(" · ") || " "}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Time tracking: the thing field staff do every day */}
          <section
            className="rounded-[10px] p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            style={{ background: clockedIn ? "var(--petrol-900)" : "var(--panel)", color: clockedIn ? "#fff" : "var(--ink)", border: clockedIn ? "1px solid var(--petrol-900)" : "1px solid var(--line)" }}
          >
            <div>
              <p className="text-sm" style={{ color: clockedIn ? "#9db8bf" : "var(--ink-soft)" }}>{t("dash.timeTracking")}</p>
              <p className="font-display text-[26px] leading-tight mt-1" style={{ fontWeight: 600 }}>
                {clockedIn ? t("attendance.clockedIn") : t("attendance.clockedOut")}
              </p>
              <p className="text-sm mt-1" style={{ color: clockedIn ? "#9db8bf" : "var(--ink-soft)" }}>
                {clockedIn ? `${t("attendance.since")} ${time(data.openClock!.clock_in)}` : t("attendance.ready")}
              </p>
            </div>
            {clockedIn ? (
              <button disabled={busy} onClick={() => clock("clock_out")} className="btn-secondary" style={{ minHeight: 48, paddingInline: "1.5rem", fontSize: 15 }}>
                <LogOut size={18} /> {t("attendance.clockOut")}
              </button>
            ) : (
              <button disabled={busy} onClick={() => clock("clock_in")} className="btn-primary" style={{ minHeight: 48, paddingInline: "1.5rem", fontSize: 15 }}>
                <LogIn size={18} /> {t("attendance.clockIn")}
              </button>
            )}
          </section>

          <section className="card">
            <div className="flex items-center justify-between px-5 pt-4 pb-3">
              <h2 className="text-[16px]">{t("dash.myTasks")}</h2>
              <Link href="/worker/tasks" className="text-[13px] font-medium text-[var(--accent-dark)] hover:underline inline-flex items-center gap-1">
                {t("dash.viewAll")} <ArrowRight size={13} />
              </Link>
            </div>
            {data.tasks.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-[var(--ink-soft)]">{t("dash.myTasksEmpty")}</p>
            ) : (
              <ul>
                {data.tasks.map((tk) => (
                  <li key={tk.id} className="flex flex-col gap-3 sm:flex-row sm:items-center px-5 py-3 border-t border-[var(--line)]">
                    <Link href={`/worker/tasks/${tk.id}`} className="min-w-0 flex-1 hover:underline">
                      <p className="text-sm font-medium sm:truncate">{tk.title}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <TaskStatusBadge status={tk.status} />
                        <PriorityBadge priority={tk.priority} />
                        {tk.due_date && <span className="text-xs text-[var(--ink-faint)]">{t("tasks.due")}: {fmtDate(tk.due_date)}</span>}
                      </div>
                    </Link>
                    <div className="flex gap-2">
                      {tk.status === "pending" && (
                        <>
                          <button onClick={() => taskAction(tk.id, "accept")} className="btn-primary" style={{ minHeight: 34, padding: "0.3rem 0.8rem" }}>{t("action.accept")}</button>
                          <button onClick={() => taskAction(tk.id, "reject")} className="btn-secondary" style={{ minHeight: 34, padding: "0.3rem 0.8rem", color: "var(--danger)" }}>{t("action.reject")}</button>
                        </>
                      )}
                      {tk.status === "accepted" && (
                        <button onClick={() => taskAction(tk.id, "start")} className="btn-primary" style={{ minHeight: 34, padding: "0.3rem 0.8rem" }}>{t("action.start")}</button>
                      )}
                      {tk.status === "in_progress" && (
                        <button onClick={() => taskAction(tk.id, "finish")} className="btn-dark" style={{ minHeight: 34, padding: "0.3rem 0.8rem" }}>{t("action.finish")}</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <section className="card">
            <ul>
              {facts.map((f, i) => {
                const Icon = f.icon;
                return (
                  <li key={f.label} className={`flex items-center gap-3 px-5 py-3.5 ${i === 0 ? "" : "border-t border-[var(--line)]"}`}>
                    <span className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--accent-soft)", color: "var(--accent-dark)" }}><Icon size={17} /></span>
                    <span className="text-sm text-[var(--ink-soft)] flex-1">{f.label}</span>
                    <span className="font-display text-[20px]" style={{ fontWeight: 600 }}>{f.value}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card">
            <div className="flex items-center justify-between px-5 pt-4 pb-3">
              <h2 className="text-[16px]">{t("overview.recentAnnouncements")}</h2>
              <Link href="/worker/announcements" className="text-[13px] font-medium text-[var(--accent-dark)] hover:underline inline-flex items-center gap-1">
                {t("dash.viewAll")} <ArrowRight size={13} />
              </Link>
            </div>
            {data.announcements.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-[var(--ink-soft)]">{t("announcements.empty")}</p>
            ) : (
              <ul>
                {data.announcements.map((a) => (
                  <li key={a.id} className="px-5 py-3 border-t border-[var(--line)]">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-[var(--ink-soft)] mt-0.5 line-clamp-2">{a.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
