"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

export default function PasswordModal({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (next.length < 8) { setError(t("account.passwordTooShort")); return; }
    if (next !== repeat) { setError(t("account.passwordMismatch")); return; }
    setLoading(true);
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: current, newPassword: next }),
    });
    setLoading(false);
    if (res.status === 403) { setError(t("account.wrongPassword")); return; }
    if (!res.ok) { setError(t("errors.generic")); return; }
    showToast(t("account.passwordChanged"));
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 px-4" role="dialog" aria-modal="true">
      <form onSubmit={handleSubmit} className="card bg-white w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg">{t("account.changePassword")}</h2>
          <button type="button" onClick={onClose} aria-label={t("action.cancel")}><X size={18} className="text-[var(--ink-soft)]" /></button>
        </div>
        {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
        <div className="space-y-1.5">
          <label className="label" htmlFor="pw-current">{t("account.currentPassword")}</label>
          <input id="pw-current" className="input" type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="pw-new">{t("account.newPassword")}</label>
          <input id="pw-new" className="input" type="password" required autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="pw-repeat">{t("account.confirmPassword")}</label>
          <input id="pw-repeat" className="input" type="password" required autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className="btn-secondary" onClick={onClose}>{t("action.cancel")}</button>
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? "…" : t("action.save")}</button>
        </div>
      </form>
    </div>
  );
}
