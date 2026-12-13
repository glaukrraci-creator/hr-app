import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import db from "@/lib/db";
import AppShell from "@/components/AppShell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/worker");

  const user = db.prepare("SELECT email FROM users WHERE id = ?").get(session.userId) as { email: string };

  return (
    <AppShell role="admin" email={user.email} name="Administrator">
      {children}
    </AppShell>
  );
}
