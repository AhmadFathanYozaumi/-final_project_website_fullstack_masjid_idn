import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import NewsListClient from "@/components/NewsListClient";

export const dynamic = "force-dynamic";

export default async function BeritaPage() {
  const [sessionUser, schedules, db] = await Promise.all([
    getSessionUser(),
    getSevenDayPrayerSchedules(),
    readDb(),
  ]);

  const articles = [...db.articles].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <NewsListClient
      sessionUser={sessionUser}
      todaySchedule={schedules[0] ?? null}
      articles={articles}
    />
  );
}
