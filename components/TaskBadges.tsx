"use client";

import { useLanguage } from "@/components/LanguageProvider";
import type { TranslationKey } from "@/lib/translations";

const STATUS_STYLES: Record<string, { bg: string; fg: string }> = {
  pending: { bg: "var(--warn-soft)", fg: "var(--warn)" },
  accepted: { bg: "var(--indigo-soft)", fg: "var(--indigo)" },
  rejected: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  in_progress: { bg: "var(--indigo-soft)", fg: "var(--indigo)" },
  completed: { bg: "var(--accent-soft)", fg: "var(--accent-dark)" },
};

export function TaskStatusBadge({ status }: { status: string }) {
  const { t } = useLanguage();
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;
  const key = `tasks.status.${status}` as TranslationKey;
  return (
    <span className="badge" style={{ background: style.bg, color: style.fg }}>
      {t(key)}
    </span>
  );
}

const PRIORITY_STYLES: Record<string, { bg: string; fg: string }> = {
  low: { bg: "var(--accent-soft)", fg: "var(--accent-dark)" },
  medium: { bg: "var(--warn-soft)", fg: "var(--warn)" },
  high: { bg: "var(--danger-soft)", fg: "var(--danger)" },
};

export function PriorityBadge({ priority }: { priority: string }) {
  const { t } = useLanguage();
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium;
  const key = `tasks.priority.${priority}` as TranslationKey;
  return (
    <span className="badge" style={{ background: style.bg, color: style.fg }}>
      {t(key)}
    </span>
  );
}
