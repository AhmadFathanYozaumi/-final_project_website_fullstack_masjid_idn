import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect("/gabung");
  }
  if (sessionUser.role !== "admin") {
    redirect("/dashboard/user");
  }

  const [{ tab }, db, schedules] = await Promise.all([
    searchParams,
    readDb(),
    getSevenDayPrayerSchedules(),
  ]);

  const articles = [...db.articles].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  const agendas = [...db.agendas].sort((a, b) => a.date.localeCompare(b.date));
  const registeredUsers = db.users
    .filter((u) => u.role === "user")
    .map((u) => ({ id: u.id, name: u.name, email: u.email }));

  return (
    <AdminDashboardClient
      admin={sessionUser}
      initialArticles={articles}
      initialAgendas={agendas}
      initialGoals={db.zakatGoals}
      initialTransactions={db.zakatTransactions}
      initialSchedules={schedules}
      registeredUsers={registeredUsers}
      initialTab={tab}
    />
  );
}
