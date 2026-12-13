"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { useLanguage } from "@/components/LanguageProvider";

export default function AppShell({
  role,
  email,
  name,
  photoData,
  children,
}: {
  role: "admin" | "worker";
  email: string;
  name: string;
  photoData?: string | null;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const roleLabel = role === "admin" ? t("sidebar.adminWorkspace") : t("sidebar.workerWorkspace");

  return (
    <div className="flex min-h-screen">
      <Sidebar role={role} open={open} onClose={() => setOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onMenu={() => setOpen(true)} name={name} email={email} photoData={photoData} roleLabel={roleLabel} />
        <main className="flex-1 w-full max-w-[1240px] px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
