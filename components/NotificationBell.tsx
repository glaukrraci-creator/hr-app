"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Bell } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useRouter } from "next/navigation";

type Notification = {
  id: number;
  title: string;
  body: string | null;
  link: string | null;
  read: number;
  created_at: string;
};

export default function NotificationBell() {
  const { t } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // silent - notifications are non-critical
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [load]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications/read-all", { method: "PUT" });
    load();
  }

  async function handleClickNotification(n: Notification) {
    if (!n.read) {
      await fetch(`/api/notifications/${n.id}/read`, { method: "PUT" });
      load();
    }
    if (n.link) {
      router.push(n.link);
      setOpen(false);
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative h-10 w-10 rounded-lg flex items-center justify-center transition-colors hover:bg-[var(--bg)]" aria-label="Benachrichtigungen"
        style={{ color: "var(--ink-soft)" }}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center"
            style={{ background: "var(--danger)" }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-[-48px] sm:right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] card bg-white z-50 max-h-96 overflow-y-auto" style={{ boxShadow: "0 12px 32px rgba(12,31,38,0.14)" }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--line)]">
            <p className="text-sm font-semibold">{t("notifications.title")}</p>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-xs text-[var(--accent-dark)] font-medium">
                {t("action.markAllRead")}
              </button>
            )}
          </div>
          <div>
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => handleClickNotification(n)}
                className="w-full text-left px-4 py-3 border-b border-[var(--line)] last:border-0 hover:bg-[var(--bg)] transition-colors"
                style={{ background: n.read ? "transparent" : "var(--accent-soft)" }}
              >
                <p className="text-sm font-medium">{n.title}</p>
                {n.body && <p className="text-xs text-[var(--ink-soft)] mt-0.5">{n.body}</p>}
                <p className="text-[11px] text-[var(--ink-faint)] mt-1">{n.created_at}</p>
              </button>
            ))}
            {notifications.length === 0 && (
              <p className="text-sm text-[var(--ink-soft)] text-center py-8">{t("notifications.empty")}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
