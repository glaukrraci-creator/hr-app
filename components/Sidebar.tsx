"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Building2, Wallet, CalendarClock, Clock, Star, FileText,
  Megaphone, BarChart3, ListChecks, Briefcase, Contact, Settings, X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import LogoMark from "@/components/LogoMark";
import type { TranslationKey } from "@/lib/translations";

const iconMap = {
  overview: LayoutDashboard, employees: Users, departments: Building2, paystubs: Wallet,
  leave: CalendarClock, attendance: Clock, performance: Star, documents: FileText,
  announcements: Megaphone, reports: BarChart3, tasks: ListChecks, projects: Briefcase,
  clients: Contact, settings: Settings,
};

type Item = { href: string; label: TranslationKey; icon: keyof typeof iconMap };
type Group = { heading?: TranslationKey; items: Item[] };

const adminGroups: Group[] = [
  { items: [{ href: "/admin", label: "nav.overview", icon: "overview" }] },
  {
    heading: "nav.group.team",
    items: [
      { href: "/admin/employees", label: "nav.employees", icon: "employees" },
      { href: "/admin/departments", label: "nav.departments", icon: "departments" },
      { href: "/admin/attendance", label: "nav.attendance", icon: "attendance" },
      { href: "/admin/leave", label: "nav.leave", icon: "leave" },
      { href: "/admin/performance", label: "nav.performance", icon: "performance" },
    ],
  },
  {
    heading: "nav.group.work",
    items: [
      { href: "/admin/tasks", label: "nav.tasks", icon: "tasks" },
      { href: "/admin/projects", label: "nav.projects", icon: "projects" },
      { href: "/admin/clients", label: "nav.clients", icon: "clients" },
    ],
  },
  {
    heading: "nav.group.finance",
    items: [
      { href: "/admin/paystubs", label: "nav.paystubs", icon: "paystubs" },
      { href: "/admin/reports", label: "nav.reports", icon: "reports" },
    ],
  },
  {
    heading: "nav.group.admin",
    items: [
      { href: "/admin/documents", label: "nav.documents", icon: "documents" },
      { href: "/admin/announcements", label: "nav.announcements", icon: "announcements" },
      { href: "/admin/settings", label: "nav.settings", icon: "settings" },
    ],
  },
];

const workerGroups: Group[] = [
  { items: [{ href: "/worker", label: "nav.overview", icon: "overview" }] },
  {
    heading: "nav.group.mine",
    items: [
      { href: "/worker/tasks", label: "nav.myTasks", icon: "tasks" },
      { href: "/worker/projects", label: "nav.myProjects", icon: "projects" },
      { href: "/worker/attendance", label: "nav.attendance", icon: "attendance" },
    ],
  },
  {
    heading: "nav.group.docs",
    items: [
      { href: "/worker/paystubs", label: "nav.myPaystubs", icon: "paystubs" },
      { href: "/worker/leave", label: "nav.myLeave", icon: "leave" },
      { href: "/worker/performance", label: "nav.myReviews", icon: "performance" },
      { href: "/worker/documents", label: "nav.myDocuments", icon: "documents" },
    ],
  },
  { items: [{ href: "/worker/announcements", label: "nav.announcements", icon: "announcements" }] },
];

export default function Sidebar({
  role,
  open,
  onClose,
}: {
  role: "admin" | "worker";
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [companyName, setCompanyName] = useState("HR Portal");
  const [logoData, setLogoData] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setCompanyName(d.settings.company_name || "HR Portal");
          setLogoData(d.settings.logo_data || null);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    onClose(); // close the mobile drawer after navigating
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const groups = role === "admin" ? adminGroups : workerGroups;
  const rootHref = role === "admin" ? "/admin" : "/worker";

  function isActive(href: string) {
    if (href === rootHref) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[268px] shrink-0 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: "var(--sidebar-bg)" }}
        aria-label="Navigation"
      >
        <div className="h-[60px] px-5 flex items-center justify-between gap-3 shrink-0" style={{ borderBottom: "1px solid var(--sidebar-line)" }}>
          <div className="flex items-center gap-3 min-w-0">
            {logoData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoData} alt="" className="h-8 w-8 rounded-lg object-cover shrink-0" />
            ) : (
              <LogoMark size={32} label={companyName} />
            )}
            <span className="font-display text-white text-[17px] truncate" style={{ fontWeight: 600 }}>
              {companyName}
            </span>
          </div>
          <button onClick={onClose} className="lg:hidden text-[var(--sidebar-text)]" aria-label="Menü schließen">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map((group, gi) => (
            <div key={gi} className={gi === 0 ? "" : "mt-5"}>
              {group.heading && (
                <p className="px-3 mb-1.5 text-[12px] font-medium" style={{ color: "#6f8f98" }}>
                  {t(group.heading)}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  const Icon = iconMap[item.icon];
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="relative flex items-center gap-3 rounded-md pl-4 pr-3 py-2 text-[14px] font-medium transition-colors"
                        style={{
                          background: active ? "var(--sidebar-active-bg)" : "transparent",
                          color: active ? "var(--sidebar-active-text)" : "var(--sidebar-text)",
                        }}
                        aria-current={active ? "page" : undefined}
                      >
                        {active && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full" style={{ background: "var(--signal)" }} />
                        )}
                        <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
                        {t(item.label)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
