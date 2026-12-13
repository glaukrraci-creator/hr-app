"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function SettingsPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [companyName, setCompanyName] = useState("");
  const [logoData, setLogoData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then((d) => {
      if (d.settings) { setCompanyName(d.settings.company_name); setLogoData(d.settings.logo_data); }
    });
  }, []);

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoData(await fileToBase64(file));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ companyName, logoData }) });
    setLoading(false);
    showToast(t("settings.saved"));
  }

  return (
    <div>
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />
      <form onSubmit={handleSave} className="card p-6 max-w-lg space-y-5">
        <div className="flex items-center gap-4">
          {logoData ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoData} alt="" className="h-16 w-16 rounded-xl object-cover border border-[var(--line)]" />
          ) : (
            <div className="h-16 w-16 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-dark)] flex items-center justify-center text-2xl font-bold">
              {companyName.charAt(0).toUpperCase() || "H"}
            </div>
          )}
          <div className="space-y-1.5 flex-1">
            <label className="label">{t("settings.logo")}</label>
            <input className="input" type="file" accept="image/*" onChange={handleLogoChange} />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="label">{t("settings.companyName")}</label>
          <input className="input" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">{loading ? "…" : t("settings.save")}</button>
      </form>
    </div>
  );
}
