import { getSessionUser } from "@/lib/auth";
import { getJakartaDateString } from "@/lib/date-utils";
import { readDb } from "@/lib/db";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import AgendaPageClient from "@/components/AgendaPageClient";

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  const [sessionUser, schedules, db] = await Promise.all([
    getSessionUser(),
    getSevenDayPrayerSchedules(),
    readDb(),
  ]);

  const agendas = [...db.agendas].sort((a, b) => a.date.localeCompare(b.date));
  const defaultDate = getJakartaDateString(0);

  return (
    <AgendaPageClient
      sessionUser={sessionUser}
      todaySchedule={schedules[0] ?? null}
      agendas={agendas}
      defaultDate={defaultDate}
    />
  );
}
