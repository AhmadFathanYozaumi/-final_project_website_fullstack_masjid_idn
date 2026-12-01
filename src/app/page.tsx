import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import LandingPageClient from "@/components/LandingPageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [sessionUser, schedules, db] = await Promise.all([
    getSessionUser(),
    getSevenDayPrayerSchedules(),
    readDb(),
  ]);

  const agendas = [...db.agendas].sort((a, b) => a.date.localeCompare(b.date));
  const articles = [...db.articles].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <LandingPageClient
      sessionUser={sessionUser}
      schedules={schedules}
      agendas={agendas}
      articles={articles}
    />
  );
}
