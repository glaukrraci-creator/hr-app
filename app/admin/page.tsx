"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, UserPlus, Wallet, ArrowRight, Check, X, AlertCircle, Hourglass } from "lucide-react";
import PayrollTrendChart from "@/components/PayrollTrendChart";
import Avatar from "@/components/Avatar";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";
import type { TranslationKey } from "@/lib/translations";
import { fmtDate } from "@/lib/format";

type Person = { full_name: string; photo_data: string | null };
type OverviewData = {
  employeeCount: number; openTasks: number; awaitingAcceptance: number; pendingLeave: number;
  clockedIn: (Person & { id: number; clock_in: string; job_title: string | null })[];
  inProgress: (Person & { id: number; title: string; started_at: string })[];
  overdue: { id: number; title: string; due_date: string; full_name: string }[];
  pendingLeaveList: (Person & { id: number; leave_type: string; start_date: string; end_date: string })[];
  trend: { month: string; net: number }[];
  recentAnnouncements: { id: number; title: string; body: string; created_at: string }[];
};

const time = (iso: string) => new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

function Panel({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <section className="card">
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <h2 className="text-[16px]">{title}</h2>
        {href && (
          <Link href={href} className="text-[13px] font-medium text-[var(--accent-dark)] hover:underline inline-flex items-center gap-1">
            {t("dash.viewAll")} <ArrowRight size={13} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default function AdminOverview() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [data, setData] = useState<OverviewData | null>(null);

  const load = useCallback(() => {
    fetch("/api/admin/overview").then((r) => r.json()).then(setData);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function decideLeave(id: number, status: "approved" | "rejected") {
    await fetch(`/api/leave/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    showToast(t("toast.updated"));
    load();
  }

  if (!data) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-10 w-72 rounded-md bg-[var(--line)]" />
        <div className="h-24 rounded-[10px] bg-[var(--line)]" />
        <div className="h-64 rounded-[10px] bg-[var(--line)]" />
      </div>
    );
  }

  const hour = new Date().getHours();
  const greeting = hour < 11 ? t("dash.morning") : hour < 18 ? t("dash.day") : t("dash.evening");
  const dateLabel = new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
  const nothingWaiting = data.pendingLeaveList.length === 0 && data.overdue.length === 0 && data.awaitingAcceptance === 0;

  const stats = [
    { label: t("dash.activeStaff"), value: data.employeeCount },
    { label: t("dash.present"), value: data.clockedIn.length },
    { label: t("dash.openTasks"), value: data.openTasks },
    { label: t("dash.pendingLeave"), value: data.pendingLeave },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-6">
        <div>
          <p className="text-sm text-[var(--ink-soft)]">{dateLabel}</p>
          <h1 className="text-[30px] leading-tight mt-0.5">{greeting}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/tasks?new=1" className="btn-primary"><Plus size={16} /> {t("dash.newTask")}</Link>
          <Link href="/admin/employees?new=1" className="btn-secondary"><UserPlus size={16} /> {t("dash.addEmployee")}</Link>
          <Link href="/admin/paystubs?new=1" className="btn-secondary"><Wallet size={16} /> {t("dash.newStub")}</Link>
        </div>
      </div>

      <div className="stat-strip mb-6">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="text-[13px] text-[var(--ink-soft)]">{s.label}</p>
            <p className="font-display text-[34px] leading-none mt-2" style={{ fontWeight: 600 }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Panel title={t("dash.inField")} href="/admin/tasks">
            {data.inProgress.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-[var(--ink-soft)]">{t("dash.inFieldEmpty")}</p>
            ) : (
              <ul>
                {data.inProgress.map((tk) => (
                  <li key={tk.id}>
                    <Link href={`/admin/tasks/${tk.id}`} className="flex items-center gap-3 px-5 py-3 border-t border-[var(--line)] hover:bg-[var(--bg-2)]">
                      <Avatar photoData={tk.photo_data} name={tk.full_name} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{tk.title}</p>
                        <p className="text-xs text-[var(--ink-soft)]">{tk.full_name}</p>
                      </div>
                      <span className="text-xs text-[var(--ink-soft)] whitespace-nowrap">{t("dash.since")} {time(tk.started_at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title={t("dash.attention")}>
            {nothingWaiting ? (
              <p className="px-5 pb-5 text-sm text-[var(--ink-soft)]">{t("dash.attentionEmpty")}</p>
            ) : (
              <ul>
                {data.pendingLeaveList.map((l) => (
                  <li key={`l${l.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3 border-t border-[var(--line)]">
                    <Avatar photoData={l.photo_data} name={l.full_name} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{l.full_name}</p>
                      <p className="text-xs text-[var(--ink-soft)]">
                        {t(`leave.${l.leave_type}` as TranslationKey)}: {fmtDate(l.start_date)} – {fmtDate(l.end_date)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => decideLeave(l.id, "approved")} className="btn-secondary" style={{ minHeight: 34, padding: "0.3rem 0.7rem" }}>
                        <Check size={14} /> {t("action.approve")}
                      </button>
                      <button onClick={() => decideLeave(l.id, "rejected")} className="btn-secondary" style={{ minHeight: 34, padding: "0.3rem 0.7rem", color: "var(--danger)" }}>
                        <X size={14} /> {t("action.reject")}
                      </button>
                    </div>
                  </li>
                ))}
                {data.overdue.map((o) => (
                  <li key={`o${o.id}`}>
                    <Link href={`/admin/tasks/${o.id}`} className="flex items-center gap-3 px-5 py-3 border-t border-[var(--line)] hover:bg-[var(--bg-2)]">
                      <span className="h-9 w-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}><AlertCircle size={17} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{o.title}</p>
                        <p className="text-xs text-[var(--ink-soft)]">{o.full_name}</p>
                      </div>
                      <span className="text-xs font-medium" style={{ color: "var(--danger)" }}>{t("dash.overdue")}: {fmtDate(o.due_date)}</span>
                    </Link>
                  </li>
                ))}
                {data.awaitingAcceptance > 0 && (
                  <li>
                    <Link href="/admin/tasks" className="flex items-center gap-3 px-5 py-3 border-t border-[var(--line)] hover:bg-[var(--bg-2)]">
                      <span className="h-9 w-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--warn-soft)", color: "var(--warn)" }}><Hourglass size={16} /></span>
                      <p className="text-sm font-medium flex-1">{data.awaitingAcceptance} {data.awaitingAcceptance === 1 ? t("dash.awaitingOne") : t("dash.awaiting")}</p>
                      <ArrowRight size={15} className="text-[var(--ink-faint)]" />
                    </Link>
                  </li>
                )}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title={t("dash.presentList")} href="/admin/attendance">
            {data.clockedIn.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-[var(--ink-soft)]">{t("dash.presentEmpty")}</p>
            ) : (
              <ul>
                {data.clockedIn.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 px-5 py-2.5 border-t border-[var(--line)]">
                    <Avatar photoData={c.photo_data} name={c.full_name} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{c.full_name}</p>
                      {c.job_title && <p className="text-xs text-[var(--ink-soft)] truncate">{c.job_title}</p>}
                    </div>
                    <span className="text-xs text-[var(--ink-soft)] whitespace-nowrap">{time(c.clock_in)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title={t("overview.recentAnnouncements")} href="/admin/announcements">
            {data.recentAnnouncements.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-[var(--ink-soft)]">{t("announcements.empty")}</p>
            ) : (
              <ul>
                {data.recentAnnouncements.map((a) => (
                  <li key={a.id} className="px-5 py-3 border-t border-[var(--line)]">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-[var(--ink-soft)] mt-0.5 line-clamp-2">{a.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="lg:col-span-3">
          <Panel title={t("overview.payrollTrend")} href="/admin/reports">
            <div className="px-5 pb-5"><PayrollTrendChart data={data.trend} /></div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
