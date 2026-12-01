"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Filter,
  MapPin,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  UserCheck,
} from "lucide-react";
import type {
  PrayerDaySchedule,
  PrayerName,
  SessionUser,
} from "@/lib/types";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PrayerPopupModal, { getNextPrayerInfo } from "./PrayerPopupModal";
import { ScrollEnhancements } from "./MotionPrimitives";

interface PrayerTimeClientProps {
  sessionUser: SessionUser | null;
  schedules: PrayerDaySchedule[];
}

const PRAYER_OPTIONS: Array<"Semua" | PrayerName> = [
  "Semua",
  "Subuh",
  "Dzuhur",
  "Ashar",
  "Maghrib",
  "Isya",
];

function PrayerCardIcon({ name }: { name: PrayerName }) {
  switch (name) {
    case "Subuh":
      return <Sunrise className="w-5 h-5 text-sky-600" />;
    case "Dzuhur":
      return <Sun className="w-5 h-5 text-amber-500" />;
    case "Ashar":
      return <Sun className="w-5 h-5 text-amber-600" />;
    case "Maghrib":
      return <Sunset className="w-5 h-5 text-orange-600" />;
    case "Isya":
      return <Moon className="w-5 h-5 text-indigo-700" />;
  }
}

export default function PrayerTimeClient({
  sessionUser,
  schedules,
}: PrayerTimeClientProps) {
  const todaySchedule = schedules[0] ?? null;
  const [selectedDate, setSelectedDate] = useState<string>(
    todaySchedule?.date ?? ""
  );
  const [selectedPrayer, setSelectedPrayer] = useState<"Semua" | PrayerName>(
    "Semua"
  );
  const [popupOpen, setPopupOpen] = useState(false);

  const activeDay = useMemo(
    () => schedules.find((s) => s.date === selectedDate) ?? schedules[0],
    [schedules, selectedDate]
  );

  const nextInfo = useMemo(
    () => getNextPrayerInfo(todaySchedule),
    [todaySchedule]
  );

  const visibleSlots = useMemo(() => {
    if (!activeDay) return [];
    if (selectedPrayer === "Semua") return activeDay.prayers;
    return activeDay.prayers.filter((p) => p.name === selectedPrayer);
  }, [activeDay, selectedPrayer]);

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollEnhancements />
      <Navbar sessionUser={sessionUser} todaySchedule={todaySchedule} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-28 pb-10 space-y-8">
        {/* Page Header Banner */}
        <section className="glass-panel-strong rounded-3xl p-6 sm:p-10 relative overflow-hidden animate-hero-item">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5" />
                <span>Jadwal Sholat 7 Hari Ke Depan</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Waktu Sholat, Imam &amp; Iqomah
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Data waktu sholat diambil otomatis dari API jadwal resmi
                (Kemenag RI / Aladhan) untuk 7 hari ke depan dan dapat
                disesuaikan langsung oleh Admin apabila ada koreksi lokal
                masjid.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="px-4 py-3 rounded-2xl bg-gradient-to-r from-[#00236f] to-[#1e3a8a] text-white shadow-md">
                <div className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
                  Sholat Berikutnya Hari Ini
                </div>
                <div className="text-base font-extrabold mt-0.5 flex items-center gap-2">
                  <span>
                    {nextInfo.nextName} • {nextInfo.nextTime} WIB
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPopupOpen(true)}
                className="px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Buka Pop Up Ringkas
              </button>
            </div>
          </div>
        </section>

        {/* Filter Controls: Pilih Tanggal, Pilih Hari, Pilih Waktu Sholat */}
        <section className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Filter className="w-4 h-4 text-amber-600" />
              <span>Filter Tanggal, Hari &amp; Waktu Sholat</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Dropdown Pilih Tanggal & Hari */}
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-xs">
                <Calendar className="w-4 h-4 text-[#1e3a8a]" />
                <select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  aria-label="Pilih Tanggal dan Hari"
                  className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
                >
                  {schedules.map((day, idx) => (
                    <option key={day.date} value={day.date}>
                      {idx === 0 ? "Hari Ini — " : ""}
                      {day.dayName}, {day.readableDate}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter Waktu Sholat */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {PRAYER_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedPrayer(opt)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      selectedPrayer === opt
                        ? "bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-xs"
                        : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 7-Day Horizontal Quick Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {schedules.map((day, idx) => {
              const active = day.date === activeDay?.date;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDate(day.date)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? "bg-gradient-to-br from-amber-50 to-amber-100/70 border-amber-400 shadow-sm"
                      : "bg-white/85 border-slate-200/80 hover:border-sky-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-extrabold ${
                        active ? "text-amber-800" : "text-slate-900"
                      }`}
                    >
                      {day.dayName}
                    </span>
                    {idx === 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-bold">
                        HARI INI
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {day.readableDate}
                  </div>
                  <div className="mt-2 text-[10px] font-semibold">
                    {day.source === "Disesuaikan Admin" ? (
                      <span className="text-amber-700">
                        • Disesuaikan Admin
                      </span>
                    ) : (
                      <span className="text-sky-700">• {day.source}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Day Details: Adzan, Iqomah, Imam, Lokasi */}
        {activeDay && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {activeDay.dayName}, {activeDay.readableDate}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeDay.locationLabel} • Terbit / Syuruq:{" "}
                  <strong className="text-amber-700">{activeDay.syuruq}</strong>
                  {activeDay.hijriDate ? ` • ${activeDay.hijriDate}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                    activeDay.source === "Disesuaikan Admin"
                      ? "bg-amber-50 border-amber-300 text-amber-800"
                      : "bg-sky-50 border-sky-200 text-sky-800"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{activeDay.source}</span>
                </span>
                {sessionUser?.role === "admin" && (
                  <Link
                    href="/dashboard/admin?tab=sholat"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e3a8a] text-white text-xs font-bold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Edit di Admin</span>
                  </Link>
                )}
              </div>
            </div>

            <div
              key={`${activeDay.date}-${selectedPrayer}`}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-tab-in"
            >
              {visibleSlots.map((slot) => {
                const isTodayNext =
                  activeDay.date === todaySchedule?.date &&
                  slot.name === nextInfo.nextName;
                return (
                  <div
                    key={slot.name}
                    className={`rounded-3xl p-6 border noor-card-interactive ${
                      isTodayNext
                        ? "bg-gradient-to-br from-white via-amber-50/60 to-amber-100/50 border-amber-400 shadow-lg shadow-amber-500/10"
                        : "glass-panel hover:border-sky-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center shadow-xs">
                          <PrayerCardIcon name={slot.name} />
                        </div>
                        <div>
                          <h3 className="text-lg font-extrabold text-slate-900">
                            {slot.name}
                          </h3>
                          <span className="text-[11px] text-slate-500">
                            {slot.isOverridden
                              ? "Koreksi Manual Admin"
                              : "Sinkron API"}
                          </span>
                        </div>
                      </div>
                      {isTodayNext && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-extrabold tracking-wide">
                          BERIKUTNYA
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Waktu Adzan
                        </span>
                        <span className="text-2xl font-extrabold text-[#00236f] font-mono mt-0.5 block">
                          {slot.adzan}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Waktu Iqomah
                        </span>
                        <span className="text-2xl font-extrabold text-amber-700 font-mono mt-0.5 block">
                          {slot.iqomah}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-200/70 space-y-2 text-xs">
                      <div className="flex items-start gap-2 text-slate-700">
                        <UserCheck className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                            Imam Bertugas
                          </span>
                          <span className="font-semibold text-slate-900">
                            {slot.imam}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 text-slate-700">
                        <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                            Lokasi Pelaksanaan
                          </span>
                          <span className="font-medium text-slate-700">
                            {slot.lokasi}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />

      <PrayerPopupModal
        isOpen={popupOpen}
        onClose={() => setPopupOpen(false)}
        todaySchedule={todaySchedule}
      />
    </div>
  );
}
