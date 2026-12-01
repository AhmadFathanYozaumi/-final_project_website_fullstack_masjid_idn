import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import UserDashboardClient from "@/components/UserDashboardClient";

export const dynamic = "force-dynamic";

export default async function UserDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect("/gabung");
  }
  if (sessionUser.role === "admin") {
    redirect("/dashboard/admin");
  }

  const [{ tab }, db] = await Promise.all([searchParams, readDb()]);

  const articles = [...db.articles].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  const agendas = [...db.agendas].sort((a, b) => a.date.localeCompare(b.date));
  const myTransactions = db.zakatTransactions.filter(
    (t) => t.userId === sessionUser.id
  );

  return (
    <UserDashboardClient
      user={sessionUser}
      initialArticles={articles}
      initialAgendas={agendas}
      initialGoals={db.zakatGoals}
      initialMyTransactions={myTransactions}
      initialTab={tab}
    />
  );
}
