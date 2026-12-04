"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import type {
  AgendaItem,
  PrayerDaySchedule,
  SessionUser,
} from "@/lib/types";
import {
  formatReadableDate,
  INDONESIAN_MONTHS,
  ORDERED_DAYS,
} from "@/lib/date-utils";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ScrollEnhancements } from "./MotionPrimitives";

interface AgendaPageClientProps {
  sessionUser: SessionUser | null;
  todaySchedule: PrayerDaySchedule | null;
  agendas: AgendaItem[];
  defaultDate: string;
}

export default function AgendaPageClient({
  sessionUser,
  todaySchedule,
  agendas,
  defaultDate,
}: AgendaPageClientProps) {
  const [initY, initM, initD] = defaultDate.split("-").map(Number);

  const [selectedYear, setSelectedYear] = useState<string>(
    String(initY || 2026)
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(
    String(initM || 11)
  );
  const [selectedDayNum, setSelectedDayNum] = useState<string>("Semua");
  const [selectedDayName, setSelectedDayName] = useState<string>("Semua");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");

  const availableYears = useMemo(() => {
    const years = new Set<number>([2025, 2026, 2027]);
    agendas.forEach((a) => {
      const y = Number(a.date.split("-")[0]);
      if (y) years.add(y);
    });
    return Array.from(years).sort((a, b) => a - b);
  }, [agendas]);

  const daysInMonth = useMemo(() => {
    const y = Number(selectedYear) || 2026;
    const m = Number(selectedMonth) || 11;
    return new Date(y, m, 0).getDate();
  }, [selectedYear, selectedMonth]);

  // Mini Calendar grid for selected month & year
  const calendarCells = useMemo(() => {
    const y = Number(selectedYear) || 2026;
    const m = Number(selectedMonth) || 11;
    const firstWeekday = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0=Sun..6=Sat
    // Convert to Senin-first offset (Mon=0..Sun=6)
    const offset = firstWeekday === 0 ? 6 : firstWeekday - 1;
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < offset; i++) cells.push({ day: null, dateStr: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(
        2,
        "0"
      )}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [selectedYear, selectedMonth, daysInMonth]);

  const agendaDateCounts = useMemo(() => {
    const map = new Map<string, number>();
    agendas.forEach((a) => {
      map.set(a.date, (map.get(a.date) ?? 0) + 1);
    });
    return map;
  }, [agendas]);

  const filteredAgendas = useMemo(() => {
    return agendas.filter((item) => {
      const [yStr, mStr, dStr] = item.date.split("-");
      if (selectedYear !== "Semua" && Number(yStr) !== Number(selectedYear)) {
        return false;
      }
      if (selectedMonth !== "Semua" && Number(mStr) !== Number(selectedMonth)) {
        return false;
      }
      if (selectedDayNum !== "Semua" && Number(dStr) !== Number(selectedDayNum)) {
        return false;
      }
      if (selectedDayName !== "Semua" && item.dayName !== selectedDayName) {
        return false;
      }
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [
    agendas,
    selectedYear,
    selectedMonth,
    selectedDayNum,
    selectedDayName,
    selectedCategory,
  ]);

  function handleResetFilters() {
    setSelectedYear(String(initY || 2026));
    setSelectedMonth(String(initM || 11));
    setSelectedDayNum("Semua");
    setSelectedDayName("Semua");
    setSelectedCategory("Semua");
  }

  function handleSelectToday() {
    setSelectedYear(String(initY));
    setSelectedMonth(String(initM));
    setSelectedDayNum(String(initD));
    setSelectedDayName("Semua");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollEnhancements />
      <Navbar sessionUser={sessionUser} todaySchedule={todaySchedule} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-28 pb-10 space-y-8">
        {/* Header */}
        <section className="glass-panel-strong rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 animate-hero-item">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold uppercase tracking-wider">
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Section 3 • Daily Agenda Masjid</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Kalender &amp; Agenda Harian Masjid
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Pilih <strong>hari, tanggal, bulan, dan tahun</strong> untuk
              melihat agenda kegiatan yang tersedia. Seluruh agenda terbaru yang
              dibuat oleh Admin langsung tersinkron di halaman ini dan di
              Dashboard User.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSelectToday}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all cursor-pointer"
            >
              Filter Hari Ini ({formatReadableDate(defaultDate)})
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tampilkan Bulan Ini</span>
            </button>
            {sessionUser?.role === "admin" && (
              <Link
                href="/dashboard/admin?tab=agenda"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1e3a8a] text-white font-bold text-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Tambah Agenda (Admin)</span>
              </Link>
            )}
          </div>
        </section>

        {/* Filter Bar + Mini Interactive Calendar */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Explicit Selectors (Hari, Tanggal, Bulan, Tahun) + Mini Calendar */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5 h-fit">
            <h2 className="text-base font-extrabold text-slate-900">
              Pilih Hari, Tanggal, Bulan &amp; Tahun
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {/* Hari */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Hari
                </label>
                <select
                  value={selectedDayName}
                  onChange={(e) => setSelectedDayName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-sky-500"
                >
                  <option value="Semua">Semua Hari</option>
                  {ORDERED_DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tanggal */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Tanggal
                </label>
                <select
                  value={selectedDayNum}
                  onChange={(e) => setSelectedDayNum(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-sky-500"
                >
                  <option value="Semua">Semua Tanggal</option>
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                    (d) => (
                      <option key={d} value={String(d)}>
                        Tanggal {d}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* Bulan */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Bulan
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(e.target.value);
                    setSelectedDayNum("Semua");
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-sky-500"
                >
                  <option value="Semua">Semua Bulan</option>
                  {INDONESIAN_MONTHS.map((m, i) => (
                    <option key={m} value={String(i + 1)}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tahun */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Tahun
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-sky-500"
                >
                  <option value="Semua">Semua Tahun</option>
                  {availableYears.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category Pills */}
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Kategori Kegiatan
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Semua",
                  "Kajian",
                  "Lab IDN Tech",
                  "Tahfidz",
                  "Keluarga",
                  "Sosial",
                ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-[#1e3a8a] text-white border-[#1e3a8a]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-amber-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Calendar */}
            {selectedMonth !== "Semua" && selectedYear !== "Semua" && (
              <div className="pt-4 border-t border-slate-200/80">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#00236f]">
                    {INDONESIAN_MONTHS[Number(selectedMonth) - 1]}{" "}
                    {selectedYear}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Titik amber = ada agenda
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-1">
                  {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Aha"].map(
                    (h) => (
                      <div key={h} className="py-1">
                        {h}
                      </div>
                    )
                  )}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {calendarCells.map((cell, i) => {
                    if (!cell.day || !cell.dateStr) {
                      return <div key={`empty-${i}`} className="h-9" />;
                    }
                    const count = agendaDateCounts.get(cell.dateStr) ?? 0;
                    const isSelected =
                      selectedDayNum !== "Semua" &&
                      Number(selectedDayNum) === cell.day;
                    const isToday = cell.dateStr === defaultDate;
                    return (
                      <button
                        key={cell.dateStr}
                        type="button"
                        onClick={() =>
                          setSelectedDayNum(
                            isSelected ? "Semua" : String(cell.day)
                          )
                        }
                        className={`h-9 rounded-xl flex flex-col items-center justify-center text-xs font-semibold relative transition-all cursor-pointer border ${
                          isSelected
                            ? "bg-amber-500 text-slate-950 border-amber-500 font-extrabold shadow-xs"
                            : isToday
                              ? "bg-sky-50 text-[#00236f] border-sky-300 font-bold"
                              : "bg-white/80 text-slate-700 border-slate-200/70 hover:border-amber-300"
                        }`}
                      >
                        <span>{cell.day}</span>
                        {count > 0 && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                              isSelected ? "bg-slate-900" : "bg-amber-500"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Agenda Results List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-panel rounded-2xl px-5 py-3.5 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-slate-800">
                Menampilkan {filteredAgendas.length} Agenda Tersedia
              </span>
              {selectedDayNum !== "Semua" && (
                <button
                  type="button"
                  onClick={() => setSelectedDayNum("Semua")}
                  className="text-xs font-bold text-amber-700 hover:underline cursor-pointer"
                >
                  Lihat Semua Tanggal Bulan Ini
                </button>
              )}
            </div>

            {filteredAgendas.length === 0 ? (
              <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
                <CalendarIcon className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">
                  Tidak ada agenda pada filter yang dipilih
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Silakan pilih tanggal yang memiliki penanda amber pada kalender
                  atau tekan tombol reset untuk melihat seluruh agenda bulan
                  ini.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Reset Filter Tanggal
                </button>
              </div>
            ) : (
              <div
                key={`${selectedYear}-${selectedMonth}-${selectedDayNum}-${selectedDayName}-${selectedCategory}`}
                className="space-y-4 animate-tab-in"
              >
                {filteredAgendas.map((item) => (
                  <article
                    key={item.id}
                    className="glass-panel rounded-3xl overflow-hidden hover:border-amber-300 noor-card-interactive flex flex-col sm:flex-row"
                  >
                    <div className="sm:w-52 h-44 sm:h-auto relative shrink-0 overflow-hidden">
                      <img
                        src={item.imageUrl || "/images/shaf%20depan%20masjid-real.jpg"}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold shadow-xs">
                        {item.category}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#00236f]">
                            {item.dayName}, {formatReadableDate(item.date)}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 font-mono text-[11px] font-semibold">
                            <Clock className="w-3 h-3" />
                            {item.timeRange}
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1.5">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                        <div className="flex flex-wrap items-center gap-4">
                          <span className="font-semibold text-slate-800">
                            Pemateri: {item.speaker}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-amber-600" />
                            {item.location}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px]">
                          <Users className="w-3 h-3" />
                          {item.audience}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
