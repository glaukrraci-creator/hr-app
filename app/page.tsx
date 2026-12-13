import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Landing from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: "Betriebsportal für Unternehmen mit Mitarbeitern",
  description:
    "Team, Aufgaben und Abrechnung an einem Ort. Das Portal ersetzt Excel, WhatsApp und Papier. Läuft im Browser.",
  openGraph: {
    title: "Betriebsportal für Unternehmen mit Mitarbeitern",
    description: "Team, Aufgaben und Abrechnung an einem Ort.",
    locale: "de_CH",
    type: "website",
  },
};

export default async function Home() {
  const session = await getSession();
  if (session) redirect(session.role === "admin" ? "/admin" : "/worker");
  // Customer deployments hide the marketing page: set NEXT_PUBLIC_SHOW_LANDING=false
  if (process.env.NEXT_PUBLIC_SHOW_LANDING === "false") redirect("/login");
  return <Landing />;
}
