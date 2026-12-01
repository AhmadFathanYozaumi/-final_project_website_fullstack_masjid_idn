import { getSessionUser } from "@/lib/auth";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import PrayerTimeClient from "@/components/PrayerTimeClient";

export const dynamic = "force-dynamic";

export default async function WaktuSholatPage() {
  const [sessionUser, schedules] = await Promise.all([
    getSessionUser(),
    getSevenDayPrayerSchedules(),
  ]);

  return <PrayerTimeClient sessionUser={sessionUser} schedules={schedules} />;
}
