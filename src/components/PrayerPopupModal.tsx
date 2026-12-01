"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  UserCheck,
  X,
} from "lucide-react";
import type { PrayerDaySchedule, PrayerName } from "@/lib/types";

interface PrayerPopupModalProps {
  isOpen: boolean;
  onClose: () => void;
  todaySchedule: PrayerDaySchedule | null;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function getJakartaClockSeconds(): number {
  const now = new Date();
  const jakarta = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return (
    jakarta.getUTCHours() * 3600 +
    jakarta.getUTCMinutes() * 60 +
    jakarta.getUTCSeconds()
  );
}

function formatCountdown(totalSec: number): string {
  const clamped = Math.max(0, totalSec);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(
    s
  ).padStart(2, "0")}`;
}

function PrayerIcon({ name }: { name: PrayerName }) {
  switch (name) {
    case "Subuh":
      return <Sunrise className="w-4 h-4 text-sky-600" />;
    case "Dzuhur":
      return <Sun className="w-4 h-4 text-amber-500" />;
    case "Ashar":
      return <Sun className="w-4 h-4 text-amber-600" />;
    case "Maghrib":
      return <Sunset className="w-4 h-4 text-orange-600" />;
    case "Isya":
      return <Moon className="w-4 h-4 text-indigo-700" />;
  }
}

export function getNextPrayerInfo(schedule: PrayerDaySchedule | null) {
  if (!schedule || schedule.prayers.length === 0) {
    return {
      nextName: "Ashar" as PrayerName,
      nextTime: "15:16",
      remainingSeconds: 1800,
    };
  }
  const nowSec = getJakartaClockSeconds();
  for (const slot of schedule.prayers) {
    const slotSec = toMinutes(slot.adzan) * 60;
    if (slotSec > nowSec) {
      return {
        nextName: slot.name,
        nextTime: slot.adzan,
        remainingSeconds: slotSec - nowSec,
      };
    }
  }
  const subuhSec = toMinutes(schedule.prayers[0].adzan) * 60;
  return {
    nextName: schedule.prayers[0].name,
    nextTime: schedule.prayers[0].adzan,
    remainingSeconds: 86400 - nowSec + subuhSec,
  };
}

export default function PrayerPopupModal({
  isOpen,
  onClose,
  todaySchedule,
}: PrayerPopupModalProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const nextInfo = useMemo(() => {
    void tick;
    return getNextPrayerInfo(todaySchedule);
  }, [todaySchedule, tick]);

  if (!isOpen || !todaySchedule) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm animate-backdrop-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prayer-modal-title"
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_24px_60px_-12px_rgba(30,58,138,0.22)] overflow-hidden animate-modal-pop">
        {/* Luminous Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#00236f] via-[#1e3a8a] to-[#006398] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/30 text-amber-300 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 id="prayer-modal-title" className="text-base sm:text-lg font-bold">
                Pop Up Waktu Sholat Fardhu
              </h3>
              <p className="text-xs text-sky-100/90">
                {todaySchedule.dayName}, {todaySchedule.readableDate} •{" "}
                {todaySchedule.locationLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pop Up Waktu Sholat"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Next Prayer Countdown Banner */}
        <div className="px-6 py-4 bg-gradient-to-r from-amber-50 via-amber-50/70 to-sky-50 border-b border-amber-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                Menuju Sholat Berikutnya
              </p>
              <p className="text-sm sm:text-base font-extrabold text-slate-900">
                {nextInfo.nextName} {nextInfo.nextTime} WIB{" "}
                <span className="text-slate-400 mx-1">•</span>
                <span className="font-mono text-[#1e3a8a]">
                  {formatCountdown(nextInfo.remainingSeconds)}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white border border-amber-300/80 text-amber-800 text-xs font-bold shadow-xs">
              Syuruq {todaySchedule.syuruq}
            </span>
            <span className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
              {todaySchedule.source}
            </span>
          </div>
        </div>

        {/* 5 Prayers Grid */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {todaySchedule.prayers.map((slot) => {
              const isNext = slot.name === nextInfo.nextName;
              return (
                <div
                  key={slot.name}
                  className={`p-4 rounded-2xl border noor-card-interactive ${
                    isNext
                      ? "bg-gradient-to-br from-amber-50 to-amber-100/60 border-amber-400 shadow-md shadow-amber-500/10"
                      : "bg-slate-50/80 border-slate-200/80 hover:border-sky-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <PrayerIcon name={slot.name} />
                      {slot.name}
                    </span>
                    {isNext && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold tracking-wide">
                        BERIKUTNYA
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">
                        Adzan
                      </span>
                      <span className="text-xl font-extrabold text-[#00236f] font-mono">
                        {slot.adzan}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">
                        Iqomah
                      </span>
                      <span className="text-sm font-bold text-amber-700 font-mono">
                        {slot.iqomah}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-200/70 space-y-1 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 truncate">
                      <UserCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span className="truncate">{slot.imam}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{slot.lokasi}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer CTA to Page 2 */}
        <div className="px-6 py-4 bg-slate-50/90 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Ingin melihat jadwal 7 hari ke depan atau memfilter tanggal &amp; waktu sholat?
          </p>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              Tutup
            </button>
            <Link
              href="/waktu-sholat"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white text-xs font-bold shadow-sm transition-all"
            >
              <span>Lihat Jadwal 7 Hari</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
