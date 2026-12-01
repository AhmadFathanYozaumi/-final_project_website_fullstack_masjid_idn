import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { clearPrayerOverride, savePrayerOverride } from "@/lib/db";
import { getSevenDayPrayerSchedules } from "@/lib/prayer-service";
import type { PrayerName, PrayerOverrideEntry } from "@/lib/types";

export async function GET() {
  const schedules = await getSevenDayPrayerSchedules();
  return NextResponse.json({ schedules });
}

export async function PUT(req: Request) {
  const admin = await requireSession("admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      date?: string;
      reset?: boolean;
      slots?: Partial<Record<PrayerName, PrayerOverrideEntry>>;
    };

    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
      return NextResponse.json(
        { error: "Format tanggal tidak valid (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    if (body.reset) {
      await clearPrayerOverride(body.date);
    } else if (body.slots) {
      await savePrayerOverride({
        date: body.date,
        updatedBy: admin.name,
        slots: body.slots,
      });
    }

    const schedules = await getSevenDayPrayerSchedules();
    return NextResponse.json({ schedules });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan jadwal sholat." },
      { status: 500 }
    );
  }
}
