import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import JoinUsClient from "@/components/JoinUsClient";

export const dynamic = "force-dynamic";

export default async function GabungPage() {
  const [sessionUser, schedules] = await Promise.all([
    getSessionUser(),
    getSevenDayPrayerSchedules(),
  ]);

  if (sessionUser) {
    redirect(
      sessionUser.role === "admin" ? "/dashboard/admin" : "/dashboard/user"
    );
  }

  return (
    <JoinUsClient
      sessionUser={sessionUser}
      todaySchedule={schedules[0] ?? null}
    />
  );
}
