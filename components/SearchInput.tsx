"use client";

import { Search } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="relative w-full sm:w-60">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
      <input
        className="input" style={{ paddingLeft: 36 }}
        placeholder={t("action.search")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t("action.search")}
      />
    </div>
  );
}
