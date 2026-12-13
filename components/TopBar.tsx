"use client";

import { Menu } from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import UserMenu from "@/components/UserMenu";

export default function TopBar({
  onMenu,
  name,
  email,
  photoData,
  roleLabel,
}: {
  onMenu: () => void;
  name: string;
  email: string;
  photoData?: string | null;
  roleLabel: string;
}) {
  return (
    <header className="topbar">
      <button onClick={onMenu} className="lg:hidden h-10 w-10 -ml-1 flex items-center justify-center rounded-lg hover:bg-[var(--bg)]" aria-label="Menü öffnen">
        <Menu size={20} />
      </button>
      <div className="flex-1" />
      <div className="flex items-center gap-1">
        <NotificationBell />
        <UserMenu name={name} email={email} photoData={photoData} roleLabel={roleLabel} />
      </div>
    </header>
  );
}
