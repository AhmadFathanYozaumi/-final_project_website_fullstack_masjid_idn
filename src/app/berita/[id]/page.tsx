import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import ArticleDetailClient from "@/components/ArticleDetailClient";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [sessionUser, schedules, db] = await Promise.all([
    getSessionUser(),
    getSevenDayPrayerSchedules(),
    readDb(),
  ]);

  const article = db.articles.find((a) => a.id === id);
  if (!article) {
    notFound();
  }

  return (
    <ArticleDetailClient
      sessionUser={sessionUser}
      todaySchedule={schedules[0] ?? null}
      initialArticle={article}
    />
  );
}
