import { readDb } from "./db";
import {
  addMinutesToTime,
  formatReadableDate,
  getJakartaDateString,
  getJakartaDayName,
} from "./date-utils";
import type {
  PrayerDaySchedule,
  PrayerName,
  PrayerOverrideDay,
  PrayerSlot,
} from "./types";

const DEFAULT_IMAMS: Record<PrayerName, string[]> = {
  Subuh: [
    "Ust. M. Ridwan Al-Hafidz",
    "Syaikh Abdul Karim Al-Yamani",
    "Ust. Hasan Basri, Lc",
  ],
  Dzuhur: [
    "Ust. Ahmad Fauzan",
    "Ust. Hilman Fauzi, M.E.Sy",
    "Ust. Farhan Maulana",
  ],
  Ashar: [
    "Ust. Farhan Maulana",
    "Ust. M. Ridwan Al-Hafidz",
    "Ust. Ahmad Fauzan",
  ],
  Maghrib: [
    "Ust. Hilman Fauzi, M.E.Sy",
    "Ust. M. Ridwan Al-Hafidz",
    "Ust. Salim Al-Hafidz",
  ],
  Isya: [
    "Ust. M. Ridwan Al-Hafidz",
    "Ust. Ahmad Fauzan",
    "Ust. Hasan Basri, Lc",
  ],
};

const DEFAULT_LOCATION = "Ruang Sholat Utama — Masjid Al-Furqon IDN";

// Deterministic Jakarta/Bogor seasonal baseline if external API is unreachable offline
const FALLBACK_BASE: Record<PrayerName | "syuruq", string> = {
  Subuh: "04:18",
  syuruq: "05:37",
  Dzuhur: "11:51",
  Ashar: "15:16",
  Maghrib: "18:02",
  Isya: "19:16",
};

interface MyQuranDayEntry {
  tanggal?: string;
  subuh?: string;
  terbit?: string;
  dzuhur?: string;
  ashar?: string;
  maghrib?: string;
  isya?: string;
  date?: string;
}

interface AladhanDayEntry {
  date?: {
    gregorian?: { date?: string };
    hijri?: { day?: string; month?: { en?: string }; year?: string };
  };
  timings?: {
    Fajr?: string;
    Sunrise?: string;
    Dhuhr?: string;
    Asr?: string;
    Maghrib?: string;
    Isha?: string;
  };
}

function cleanTime(val?: string, fallback = "00:00"): string {
  if (!val) return fallback;
  const match = val.match(/\d{2}:\d{2}/);
  return match ? match[0] : fallback;
}

async function fetchFromMyQuranMonth(
  year: number,
  month: number
): Promise<Map<string, { syuruq: string; times: Record<PrayerName, string> }>> {
  const map = new Map<
    string,
    { syuruq: string; times: Record<PrayerName, string> }
  >();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    // 1301 = Kota Jakarta (Kemenag RI)
    const url = `https://api.myquran.com/v2/sholat/jadwal/1301/${year}/${String(
      month
    ).padStart(2, "0")}`;
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timeout);
    if (!res.ok) return map;
    const json = (await res.json()) as {
      status?: boolean;
      data?: { jadwal?: MyQuranDayEntry[] };
    };
    const jadwal = json.data?.jadwal ?? [];
    for (const item of jadwal) {
      if (!item.date) continue;
      map.set(item.date, {
        syuruq: cleanTime(item.terbit, FALLBACK_BASE.syuruq),
        times: {
          Subuh: cleanTime(item.subuh, FALLBACK_BASE.Subuh),
          Dzuhur: cleanTime(item.dzuhur, FALLBACK_BASE.Dzuhur),
          Ashar: cleanTime(item.ashar, FALLBACK_BASE.Ashar),
          Maghrib: cleanTime(item.maghrib, FALLBACK_BASE.Maghrib),
          Isya: cleanTime(item.isya, FALLBACK_BASE.Isya),
        },
      });
    }
  } catch {
    // Silent fallback handled by caller
  }
  return map;
}

async function fetchFromAladhanMonth(
  year: number,
  month: number
): Promise<
  Map<
    string,
    { syuruq: string; hijriDate?: string; times: Record<PrayerName, string> }
  >
> {
  const map = new Map<
    string,
    { syuruq: string; hijriDate?: string; times: Record<PrayerName, string> }
  >();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const url = `https://api.aladhan.com/v1/calendarByCity/${year}/${month}?city=Jakarta&country=Indonesia&method=20`;
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timeout);
    if (!res.ok) return map;
    const json = (await res.json()) as { data?: AladhanDayEntry[] };
    for (const entry of json.data ?? []) {
      const ddMmYyyy = entry.date?.gregorian?.date;
      if (!ddMmYyyy) continue;
      const [dd, mm, yyyy] = ddMmYyyy.split("-");
      if (!dd || !mm || !yyyy) continue;
      const dateStr = `${yyyy}-${mm}-${dd}`;
      const hijri = entry.date?.hijri;
      const hijriDate = hijri?.day
        ? `${hijri.day} ${hijri.month?.en ?? ""} ${hijri.year ?? ""} H`
        : undefined;
      map.set(dateStr, {
        syuruq: cleanTime(entry.timings?.Sunrise, FALLBACK_BASE.syuruq),
        hijriDate,
        times: {
          Subuh: cleanTime(entry.timings?.Fajr, FALLBACK_BASE.Subuh),
          Dzuhur: cleanTime(entry.timings?.Dhuhr, FALLBACK_BASE.Dzuhur),
          Ashar: cleanTime(entry.timings?.Asr, FALLBACK_BASE.Ashar),
          Maghrib: cleanTime(entry.timings?.Maghrib, FALLBACK_BASE.Maghrib),
          Isya: cleanTime(entry.timings?.Isha, FALLBACK_BASE.Isya),
        },
      });
    }
  } catch {
    // Silent fallback handled by caller
  }
  return map;
}

export async function getSevenDayPrayerSchedules(): Promise<
  PrayerDaySchedule[]
> {
  const db = await readDb();
  const targetDates = Array.from({ length: 7 }, (_, i) =>
    getJakartaDateString(i)
  );

  // Collect distinct year-months covered by the 7-day window
  const monthKeys = new Set<string>();
  for (const d of targetDates) {
    const [y, m] = d.split("-");
    monthKeys.add(`${y}-${m}`);
  }

  const myQuranData = new Map<
    string,
    { syuruq: string; times: Record<PrayerName, string> }
  >();
  const aladhanData = new Map<
    string,
    { syuruq: string; hijriDate?: string; times: Record<PrayerName, string> }
  >();

  await Promise.all(
    Array.from(monthKeys).map(async (ym) => {
      const [yStr, mStr] = ym.split("-");
      const y = Number(yStr);
      const m = Number(mStr);
      const mq = await fetchFromMyQuranMonth(y, m);
      mq.forEach((v, k) => myQuranData.set(k, v));
      if (mq.size === 0) {
        const al = await fetchFromAladhanMonth(y, m);
        al.forEach((v, k) => aladhanData.set(k, v));
      }
    })
  );

  const prayerOrder: PrayerName[] = [
    "Subuh",
    "Dzuhur",
    "Ashar",
    "Maghrib",
    "Isya",
  ];

  return targetDates.map((dateStr, dayIndex) => {
    const mqEntry = myQuranData.get(dateStr);
    const alEntry = aladhanData.get(dateStr);
    const apiEntry = mqEntry ?? alEntry;
    const overrideDay: PrayerOverrideDay | undefined =
      db.prayerOverrides[dateStr];

    const syuruq = apiEntry?.syuruq ?? FALLBACK_BASE.syuruq;
    let hasAnyOverride = false;

    const prayers: PrayerSlot[] = prayerOrder.map((name) => {
      const baseAdzan = apiEntry
        ? apiEntry.times[name]
        : addMinutesToTime(FALLBACK_BASE[name], dayIndex % 2);
      const baseIqomah = addMinutesToTime(
        baseAdzan,
        name === "Maghrib" ? 7 : 10
      );
      const imams = DEFAULT_IMAMS[name];
      const baseImam = imams[dayIndex % imams.length];

      const ov = overrideDay?.slots?.[name];
      const isOverridden = Boolean(
        ov && (ov.adzan || ov.iqomah || ov.imam || ov.lokasi)
      );
      if (isOverridden) hasAnyOverride = true;

      return {
        name,
        adzan: ov?.adzan?.trim() || baseAdzan,
        iqomah: ov?.iqomah?.trim() || baseIqomah,
        imam: ov?.imam?.trim() || baseImam,
        lokasi: ov?.lokasi?.trim() || DEFAULT_LOCATION,
        isOverridden,
      };
    });

    const source: PrayerDaySchedule["source"] = hasAnyOverride
      ? "Disesuaikan Admin"
      : apiEntry
        ? "API Otomatis"
        : "Jadwal Lokal IDN";

    return {
      date: dateStr,
      dayName: getJakartaDayName(dateStr),
      readableDate: formatReadableDate(dateStr),
      hijriDate: alEntry?.hijriDate,
      source,
      locationLabel: "DKI Jakarta & Sekitarnya • Kemenag RI",
      syuruq,
      prayers,
    };
  });
}
