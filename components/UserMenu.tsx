"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { ChevronDown, KeyRound, LogOut } from "lucide-react";
import Avatar from "@/components/Avatar";
import PasswordModal from "@/components/PasswordModal";
import { useLanguage } from "@/components/LanguageProvider";

export default function UserMenu({
  name,
  email,
  photoData,
  roleLabel,
}: {
  name: string;
  email: string;
  photoData?: string | null;
  roleLabel: string;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 rounded-lg pl-1 pr-2 py-1 hover:bg-[var(--bg)] transition-colors"
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <Avatar photoData={photoData} name={name} size={32} />
          <span className="hidden sm:block text-sm font-medium max-w-[160px] truncate">{name}</span>
          <ChevronDown size={15} className="text-[var(--ink-faint)]" />
        </button>
        {open && (
          <div className="absolute right-0 mt-2 w-64 card bg-white z-50 overflow-hidden" role="menu" style={{ boxShadow: "0 12px 32px rgba(12,31,38,0.14)" }}>
            <div className="px-4 py-3 border-b border-[var(--line)]">
              <p className="text-sm font-semibold truncate">{name}</p>
              <p className="text-xs text-[var(--ink-soft)] truncate">{email}</p>
              <p className="text-xs text-[var(--ink-faint)] mt-0.5">{roleLabel}</p>
            </div>
            <button onClick={() => { setOpen(false); setShowPw(true); }} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--bg)] text-left" role="menuitem">
              <KeyRound size={15} className="text-[var(--ink-soft)]" /> {t("account.changePassword")}
            </button>
            <button onClick={logout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--bg)] text-left border-t border-[var(--line)]" role="menuitem">
              <LogOut size={15} className="text-[var(--ink-soft)]" /> {t("sidebar.signOut")}
            </button>
          </div>
        )}
      </div>
      {showPw && createPortal(<PasswordModal onClose={() => setShowPw(false)} />, document.body)}
    </>
  );
}
