"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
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

function PrayerIcon({
  name,
  active,
}: {
  name: PrayerName;
  active?: boolean;
}) {
  const cls = active ? "w-4 h-4 text-amber-600" : "w-4 h-4 text-slate-500";
  switch (name) {
    case "Subuh":
      return <Sunrise className={cls} />;
    case "Dzuhur":
      return <Sun className={cls} />;
    case "Ashar":
      return <Sun className={cls} />;
    case "Maghrib":
      return <Sunset className={cls} />;
    case "Isya":
      return <Moon className={cls} />;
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
  const [expandedPrayer, setExpandedPrayer] = useState<PrayerName | null>(null);

  const nextInfo = useMemo(() => {
    void tick;
    return getNextPrayerInfo(todaySchedule);
  }, [todaySchedule, tick]);

  useEffect(() => {
    if (!isOpen) return;
    setExpandedPrayer(nextInfo.nextName);
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, onClose]);

  if (!isOpen || !todaySchedule) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-backdrop-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prayer-modal-title"
    >
      <div className="relative w-full max-w-xl rounded-[26px] bg-white border border-slate-200 shadow-[0_24px_70px_-14px_rgba(15,23,42,0.28)] overflow-hidden animate-modal-pop">
        {/* Clean Architectural Top Accent Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#00236f] via-amber-500 to-[#0284c7]" />

        {/* Editorial Header */}
        <div className="px-6 sm:px-7 pt-6 pb-5 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Masjid Al-Furqon • IDN Boarding School</span>
            </div>
            <h3
              id="prayer-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight"
            >
              Jadwal Waktu Sholat
            </h3>
            <p className="text-xs text-slate-500">
              {todaySchedule.dayName}, {todaySchedule.readableDate} •{" "}
              {todaySchedule.locationLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pop Up Waktu Sholat"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Minimalist Countdown Highlight Strip */}
        <div className="mx-6 sm:mx-7 mt-5 p-4 rounded-2xl bg-[#f8fafc] border border-slate-200/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500">
                Sholat Selanjutnya
              </div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900">
                {nextInfo.nextName}{" "}
                <span className="text-[#00236f] font-mono">
                  {nextInfo.nextTime} WIB
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Hitung Mundur
            </div>
            <div className="text-lg sm:text-xl font-extrabold font-mono tabular-nums text-amber-700">
              {formatCountdown(nextInfo.remainingSeconds)}
            </div>
          </div>
        </div>

        {/* Clean Interactive Timetable List */}
        <div className="px-6 sm:px-7 py-5 space-y-2">
          {/* Table Header */}
          <div className="px-3.5 pb-1 grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <div className="col-span-5">Waktu Sholat</div>
            <div className="col-span-3 text-center">Adzan</div>
            <div className="col-span-3 text-center">Iqomah</div>
            <div className="col-span-1 text-right">Info</div>
          </div>

          {todaySchedule.prayers.map((slot) => {
            const isNext = slot.name === nextInfo.nextName;
            const isExpanded = expandedPrayer === slot.name;

            return (
              <div
                key={slot.name}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isNext
                    ? "bg-amber-50/75 border-amber-300 border-l-4 border-l-amber-500 shadow-xs"
                    : isExpanded
                      ? "bg-slate-50 border-slate-300"
                      : "bg-white border-slate-200/80 hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPrayer(isExpanded ? null : slot.name)
                  }
                  className="w-full px-3.5 py-3 grid grid-cols-12 items-center text-left cursor-pointer"
                >
                  <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                    <PrayerIcon name={slot.name} active={isNext} />
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        {slot.name}
                        {isNext && (
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500 text-white">
                            Berikutnya
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="col-span-3 text-center font-mono text-sm sm:text-base font-extrabold text-[#00236f] tabular-nums">
                    {slot.adzan}
                  </div>

                  <div className="col-span-3 text-center font-mono text-sm font-bold text-amber-700 tabular-nums">
                    {slot.iqomah}
                  </div>

                  <div className="col-span-1 flex justify-end text-slate-400">
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isExpanded ? "rotate-180 text-[#00236f]" : ""
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-3 pt-1.5 border-t border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-600 animate-tab-in">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <UserCheck className="w-3.5 h-3.5 text-[#00236f]" />
                      <span>
                        Imam: <strong className="text-slate-900">{slot.imam}</strong>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600" />
                      <span>{slot.lokasi}</span>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-7 py-4 bg-[#f8fafc] border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500 flex items-center gap-3">
            <span>
              Terbit / Syuruq:{" "}
              <strong className="text-slate-800 font-mono">
                {todaySchedule.syuruq}
              </strong>
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-[#00236f] font-medium">
              {todaySchedule.source}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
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
              className="noor-btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00236f] hover:bg-[#1e3a8a] text-white text-xs font-bold shadow-xs"
            >
              <span>Jadwal 7 Hari</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
