"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import LogoMark from "@/components/LogoMark";
import PipeNetwork from "@/components/PipeNetwork";

const showDemo = process.env.NEXT_PUBLIC_HIDE_DEMO !== "true";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(e?: string, p?: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e ?? email, password: p ?? password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t("errors.generic"));
        setLoading(false);
        return;
      }
      router.push(data.role === "admin" ? "/admin" : "/worker");
      router.refresh();
    } catch {
      setError(t("errors.serverUnreachable"));
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col relative overflow-hidden px-12 pt-10 pb-0" style={{ background: "var(--petrol-900)" }}>
        <div className="flex items-center gap-3">
          <LogoMark size={36} label="H" />
          <span className="font-display text-white text-xl" style={{ fontWeight: 600 }}>HR Portal</span>
        </div>
        <div className="mt-16 max-w-md">
          <h2 className="text-white text-[40px] leading-[1.08]" style={{ fontWeight: 600, textWrap: "balance" }}>{t("login.headline")}</h2>
          <p className="mt-4 text-[15px]" style={{ color: "#9db8bf" }}>{t("login.headlineSub")}</p>
        </div>
        <div className="mt-auto -mx-12">
          <PipeNetwork />
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-14" style={{ background: "var(--panel)" }}>
        <div className="w-full max-w-sm mx-auto">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <LogoMark size={36} label="H" />
            <span className="font-display text-xl" style={{ fontWeight: 600 }}>HR Portal</span>
          </div>

          <h1 className="text-[30px] leading-tight">{t("login.title")}</h1>
          <p className="text-[15px] text-[var(--ink-soft)] mt-1.5">{t("login.subtitle")}</p>

          <form onSubmit={(ev) => { ev.preventDefault(); signIn(); }} className="mt-8 space-y-4">
            {error && (
              <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2" role="alert">{error}</div>
            )}
            <div className="space-y-1.5">
              <label className="label" htmlFor="email">{t("login.email")}</label>
              <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div className="space-y-1.5">
              <label className="label" htmlFor="password">{t("login.password")}</label>
              <input id="password" type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full" style={{ minHeight: 44 }}>
              {loading ? t("login.loading") : t("login.button")}
            </button>
          </form>

          {showDemo && (
            <div className="mt-8 pt-6 border-t border-[var(--line)]">
              <p className="text-sm font-semibold mb-3">{t("login.demoTitle")}</p>
              <div className="grid gap-2">
                <button type="button" disabled={loading} className="btn-secondary w-full" style={{ justifyContent: "space-between" }} onClick={() => signIn("admin@company.com", "admin123")}>
                  {t("login.demoAdmin")}
                  <span className="text-xs font-normal text-[var(--ink-faint)]">admin@company.com</span>
                </button>
                <button type="button" disabled={loading} className="btn-secondary w-full" style={{ justifyContent: "space-between" }} onClick={() => signIn("mitarbeiter@company.com", "mitarbeiter123")}>
                  {t("login.demoWorker")}
                  <span className="text-xs font-normal text-[var(--ink-faint)]">mitarbeiter@company.com</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
