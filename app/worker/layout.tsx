import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import db from "@/lib/db";
import AppShell from "@/components/AppShell";

export default async function WorkerLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "worker") redirect("/admin");

  const user = db.prepare("SELECT email FROM users WHERE id = ?").get(session.userId) as { email: string };
  const emp = session.employeeId
    ? (db.prepare("SELECT full_name, photo_data FROM employees WHERE id = ?").get(session.employeeId) as
        | { full_name: string; photo_data: string | null }
        | undefined)
    : undefined;

  return (
    <AppShell role="worker" email={user.email} name={emp?.full_name || user.email} photoData={emp?.photo_data}>
      {children}
    </AppShell>
  );
}
