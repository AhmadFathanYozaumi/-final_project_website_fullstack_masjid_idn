"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  ShieldCheck,
  Terminal,
  UserPlus,
  Users,
} from "lucide-react";
import type {
  AgendaItem,
  ArticleItem,
  PrayerDaySchedule,
  SessionUser,
} from "@/lib/types";
import { formatIsoToShortDate, formatReadableDate, ORDERED_DAYS } from "@/lib/date-utils";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PrayerPopupModal, { getNextPrayerInfo } from "./PrayerPopupModal";
import {
  AnimatedCounter,
  Reveal,
  ScrollEnhancements,
} from "./MotionPrimitives";

interface LandingPageClientProps {
  sessionUser: SessionUser | null;
  schedules: PrayerDaySchedule[];
  agendas: AgendaItem[];
  articles: ArticleItem[];
}

const DEVELOPER_TEAM = [
  {
    initials: "AA",
    name: "Azzam Al-Fatih",
    role: "Lead Fullstack Engineer • X RPL B",
    bio: "Arsitek sistem jadwal sholat 7 hari terintegrasi API Kemenag, autentikasi RBAC, dan backend ZISWAF.",
    accent: "from-[#1e3a8a] to-[#0284c7]",
  },
  {
    initials: "MR",
    name: "Muhammad Rayhan",
    role: "UI/UX & Frontend Architect",
    bio: "Pengembang antarmuka Noor Luminous Sanctuary, pola geometris Islami, dan komponen responsif.",
    accent: "from-amber-500 to-amber-600",
  },
  {
    initials: "ZF",
    name: "Zaki Al-Faruqi",
    role: "Falakiyah & API Integrator",
    bio: "Penyelaras algoritma hisab waktu adzan-iqomah otomatis serta fitur koreksi jadwal admin.",
    accent: "from-sky-600 to-cyan-500",
  },
  {
    initials: "FR",
    name: "Faris Rahman",
    role: "Quality & Infrastructure",
    bio: "Pengelola persistensi data masjid, validasi alur laporan jamaah, dan keandalan platform.",
    accent: "from-emerald-600 to-teal-500",
  },
];

export default function LandingPageClient({
  sessionUser,
  schedules,
  agendas,
  articles,
}: LandingPageClientProps) {
  const todaySchedule = schedules[0] ?? null;
  const nextPrayer = useMemo(
    () => getNextPrayerInfo(todaySchedule),
    [todaySchedule]
  );

  const [prayerModalOpen, setPrayerModalOpen] = useState(false);

  // Agenda Filter State: Date OR Day (Hari)
  const [selectedDate, setSelectedDate] = useState<string>(
    todaySchedule?.date ?? ""
  );
  const [selectedDay, setSelectedDay] = useState<string>(
    todaySchedule?.dayName ?? "Ahad"
  );
  const [agendaFilterMode, setAgendaFilterMode] = useState<"date" | "day">(
    "date"
  );

  const filteredAgendas = useMemo(() => {
    if (agendaFilterMode === "date" && selectedDate) {
      return agendas.filter((a) => a.date === selectedDate);
    }
    return agendas.filter((a) => a.dayName === selectedDay);
  }, [agendas, agendaFilterMode, selectedDate, selectedDay]);

  const featuredArticles = articles.slice(0, 3);

  function handleSelectDate(dateStr: string, dayName?: string) {
    setSelectedDate(dateStr);
    if (dayName) setSelectedDay(dayName);
    setAgendaFilterMode("date");
  }

  function handleSelectDay(day: string) {
    setSelectedDay(day);
    setAgendaFilterMode("day");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollEnhancements />
      <Navbar sessionUser={sessionUser} todaySchedule={todaySchedule} />

      {/* ================= 1. HERO SECTION & POP UP WAKTU SHOLAT ================= */}
      <section className="relative min-h-[700px] lg:min-h-[780px] flex items-center justify-center pt-28 pb-16 overflow-hidden">
        {/* Seamless Hero Mosque Background */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero-mosque.jpg"
            alt="Arsitektur Masjid Al-Furqon & IDN Boarding School"
            className="w-full h-full object-cover object-center opacity-35 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#f6f8fd] via-white/55 to-white/40" />
          <div className="animate-glow-pulse absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(217,119,6,0.12),transparent_65%)]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 text-center flex flex-col items-center">
          {/* Live Next Prayer Pill (Opens Pop Up Waktu Sholat) */}
          <button
            type="button"
            onClick={() => setPrayerModalOpen(true)}
            style={{ animationDelay: "40ms" }}
            className="animate-hero-item noor-btn-tactile inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 hover:bg-white shadow-sm border border-slate-200/90 text-slate-700 text-xs sm:text-sm font-medium mb-6 cursor-pointer backdrop-blur-md hover:border-amber-300"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>
              Sholat Berikutnya:{" "}
              <strong className="text-amber-700 font-bold">
                {nextPrayer.nextName} {nextPrayer.nextTime} WIB
              </strong>{" "}
              • DKI Jakarta
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <div
            style={{ animationDelay: "110ms" }}
            className="animate-hero-item font-arabic text-2xl sm:text-4xl text-amber-800 tracking-wider mb-4"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </div>

          <div style={{ animationDelay: "180ms" }} className="animate-hero-item mb-5">
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-slate-900 tracking-tight leading-[1.18]">
              Selamat Datang di{" "}
              <span className="text-[#00236f]">Masjid Al-Furqon</span>
            </h1>
            <p className="mt-3 text-base sm:text-2xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700">
              Masjid Islamic Development Network (IDN) Boarding School
            </p>
          </div>

          <p
            style={{ animationDelay: "250ms" }}
            className="animate-hero-item text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl leading-relaxed mb-8"
          >
            Harmonisasi ruang ibadah yang menentramkan jiwa dan IDN Boarding
            School pembina santri penghafal Al-Qur&apos;an bersanad serta
            teknologi digital mutakhir untuk kemaslahatan umat.
          </p>

          {/* Hero CTAs */}
          <div
            style={{ animationDelay: "320ms" }}
            className="animate-hero-item flex flex-wrap items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={() => setPrayerModalOpen(true)}
              className="noor-btn-tactile inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <Clock className="w-4 h-4" />
              <span>Pop Up Waktu Sholat</span>
            </button>

            <Link
              href={
                sessionUser
                  ? sessionUser.role === "admin"
                    ? "/dashboard/admin"
                    : "/dashboard/user"
                  : "/gabung"
              }
              className="noor-btn-tactile inline-flex items-center gap-2 px-6 sm:px-8 py-3.5 rounded-xl bg-white/90 hover:bg-white text-slate-800 border border-slate-200/90 font-semibold text-sm shadow-sm"
            >
              <UserPlus className="w-4 h-4 text-amber-600" />
              <span>
                {sessionUser ? "Buka Dashboard Saya" : "Gabung Komunitas"}
              </span>
            </Link>
          </div>

          {/* 4 Glassmorphic Stats */}
          <div
            style={{ animationDelay: "390ms" }}
            className="animate-hero-item w-full max-w-3xl mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-center"
          >
            <div className="p-4 rounded-2xl glass-panel noor-card-interactive">
              <div className="text-xl sm:text-2xl font-bold text-amber-600">
                <AnimatedCounter target={2800} suffix="+" />
              </div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">
                Jamaah Rutin
              </div>
            </div>
            <div className="p-4 rounded-2xl glass-panel noor-card-interactive">
              <div className="text-xl sm:text-2xl font-bold text-[#00236f]">
                <AnimatedCounter target={320} suffix="+" />
              </div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">
                Santri IDN
              </div>
            </div>
            <div className="p-4 rounded-2xl glass-panel noor-card-interactive">
              <div className="text-xl sm:text-2xl font-bold text-amber-600">
                <AnimatedCounter target={100} suffix="%" formatLocale={false} />
              </div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">
                Laporan Transparan
              </div>
            </div>
            <div className="p-4 rounded-2xl glass-panel noor-card-interactive">
              <div className="text-xl sm:text-2xl font-bold text-[#00236f]">
                <AnimatedCounter target={24} suffix=" Jam" formatLocale={false} />
              </div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">
                Khidmat &amp; Ibadah
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. TENTANG MASJID & IDN ================= */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 py-16 w-full" id="tentang">
        <Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-300 text-amber-800 text-xs font-bold uppercase tracking-wider shadow-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>Pusat Ibadah &amp; Riset Teknologi Santri</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Merawat Sanad Keilmuan, Menguasai Sains &amp; Rekayasa Teknologi
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Masjid Al-Furqon &amp; IDN Boarding School memadukan kesucian
              ruang ibadah dengan dinamika pusat riset digital. Di sini, para
              santri dibimbing mengkhatamkan tahfidz Al-Qur&apos;an 30 juz
              bersanad sekaligus mendalami software engineering, keamanan siber,
              dan penerapan kecerdasan buatan etis berlandaskan syariat Islam.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl glass-panel noor-card-interactive hover:border-amber-400">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Adab &amp; Tahfidz Mutqin
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Talaqqi Al-Qur&apos;an, sanad mu&apos;tabar, pemahaman kitab
                  turots, serta pengamalan sunnah harian santri.
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] font-semibold text-amber-700">
                  <Check className="w-3.5 h-3.5" />
                  <span>30 Juz Bersanad</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl glass-panel noor-card-interactive hover:border-sky-400">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
                  <Terminal className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Lab Digital &amp; Coding
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Kurikulum software engineering modern, full-stack, cloud
                  computing, serta kecerdasan buatan etis.
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] font-semibold text-sky-700">
                  <Check className="w-3.5 h-3.5" />
                  <span>Standar Industri Global</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="px-3.5 py-1.5 rounded-xl glass-panel text-xs font-semibold text-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Asrama Santri 24 Jam
              </div>
              <div className="px-3.5 py-1.5 rounded-xl glass-panel text-xs font-semibold text-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Perpustakaan Digital Turots
              </div>
              <div className="px-3.5 py-1.5 rounded-xl glass-panel text-xs font-semibold text-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                Inkubator Riset AI Islami
              </div>
            </div>
          </div>

          {/* 4-Photo Bento Grid */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-56 relative group">
                <img
                  src="/images/hero-mosque.jpg"
                  alt="Ruang Sholat & Mihrab"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/65 backdrop-blur-sm text-white text-[11px] font-medium">
                  Ruang Sholat &amp; Mihrab
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-44 relative group">
                <img
                  src="/images/idn-maktabah.jpg"
                  alt="Maktabah & Halaqah"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/65 backdrop-blur-sm text-white text-[11px] font-medium">
                  Maktabah &amp; Halaqah
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-6">
              <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-44 relative group">
                <img
                  src="/images/idn-coding-lab.jpg"
                  alt="Laboratorium Coding IDN"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/65 backdrop-blur-sm text-white text-[11px] font-medium">
                  Laboratorium Coding IDN
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-56 relative group">
                <img
                  src="/images/idn-mentoring.jpg"
                  alt="Bimbingan Asatidz & Santri"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/65 backdrop-blur-sm text-white text-[11px] font-medium">
                  Bimbingan Asatidz &amp; Santri
                </div>
              </div>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      {/* ================= 3. DAILY AGENDA BISA PILIH TANGGAL & HARI ================= */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 py-14 w-full" id="agenda">
        <Reveal>
        <div className="glass-panel-strong rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200/80">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Majelis Taklim &amp; Kegiatan
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Agenda Harian Masjid
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Pilih <strong>tanggal</strong> atau <strong>hari</strong> untuk
                melihat jadwal kajian, workshop sains santri, dan kegiatan
                masjid terbaru dari Admin.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Date Picker */}
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-xs">
                <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleSelectDate(e.target.value)}
                  aria-label="Pilih Tanggal Agenda"
                  className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
                />
              </div>

              <Link
                href="/agenda"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white text-xs font-bold transition-colors shrink-0"
              >
                <span>Pilih Bulan &amp; Tahun Lengkap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* 7-Day Date + Day Switcher */}
          <div className="mt-6 flex flex-col gap-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full custom-scrollbar">
                {schedules.map((s) => {
                  const active =
                    agendaFilterMode === "date" && selectedDate === s.date;
                  return (
                    <button
                      key={s.date}
                      type="button"
                      onClick={() => handleSelectDate(s.date, s.dayName)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer border ${
                        active
                          ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
                          : "bg-white/80 text-slate-600 border-slate-200 hover:border-amber-300 hover:text-slate-900"
                      }`}
                    >
                      {s.dayName}, {s.readableDate.split(" ").slice(0, 2).join(" ")}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {ORDERED_DAYS.map((day) => {
                  const active =
                    agendaFilterMode === "day" && selectedDay === day;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleSelectDay(day)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all shrink-0 cursor-pointer ${
                        active
                          ? "bg-[#1e3a8a] text-white shadow-xs"
                          : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Menampilkan agenda untuk:{" "}
              <strong className="text-[#00236f]">
                {agendaFilterMode === "date"
                  ? `${formatReadableDate(selectedDate)}`
                  : `Setiap Hari ${selectedDay}`}
              </strong>{" "}
              ({filteredAgendas.length} kegiatan ditemukan)
            </div>
          </div>

          {/* Agenda Cards Grid */}
          {filteredAgendas.length === 0 ? (
            <div className="mt-8 p-10 rounded-2xl bg-slate-50/80 border border-dashed border-slate-300 text-center space-y-3">
              <p className="text-sm font-bold text-slate-700">
                Belum ada agenda terjadwal pada tanggal/hari ini.
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Coba pilih tanggal lain di atas atau buka halaman Agenda lengkap
                untuk menelusuri bulan dan tahun lainnya.
              </p>
              <Link
                href="/agenda"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
              >
                <span>Buka Kalender Agenda</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div
              key={`${agendaFilterMode}-${selectedDate}-${selectedDay}`}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 animate-tab-in"
            >
              {filteredAgendas.slice(0, 6).map((item) => {
                const badgeColor =
                  item.category === "Lab IDN Tech"
                    ? "bg-sky-600 text-white"
                    : item.category === "Keluarga" || item.category === "Sosial"
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-500 text-slate-950";
                return (
                  <div
                    key={item.id}
                    className="group bg-white/95 border border-slate-200/90 rounded-2xl overflow-hidden hover:border-amber-400 hover:shadow-lg noor-card-interactive flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 w-full overflow-hidden">
                        <img
                          src={item.imageUrl || "/images/agenda-kajian.jpg"}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                        <div
                          className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-bold shadow-sm ${badgeColor}`}
                        >
                          {item.category}
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white font-mono">
                          <span className="flex items-center gap-1 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded">
                            <Clock className="w-3 h-3 text-amber-300" />
                            {item.timeRange}
                          </span>
                          <span className="bg-emerald-500/90 text-white font-sans font-bold px-2 py-0.5 rounded">
                            {item.audience}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="text-[11px] font-semibold text-amber-700">
                          {item.dayName}, {formatReadableDate(item.date)}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-[#1e3a8a] transition-colors leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                        <div className="pt-2 flex items-center gap-3 border-t border-slate-100">
                          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
                            {item.speaker
                              .split(" ")
                              .map((w) => w[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {item.speaker}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                              <span className="truncate">{item.location}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 flex items-center justify-between border-t border-slate-100 bg-slate-50/50">
                      <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-amber-600" />
                        Terjadwal DKM
                      </span>
                      <Link
                        href="/agenda"
                        className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-all flex items-center gap-1"
                      >
                        <span>Detail Agenda</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </Reveal>
      </section>

      {/* ================= 4. LAPORAN ARTIKEL & BERITA ================= */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 py-14 w-full" id="berita">
        <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Informasi &amp; Transparansi Jamaah
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Laporan Artikel &amp; Berita
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Artikel berita masjid dan laporan keluhan jamaah lengkap dengan
              status penyelesaian dan ruang diskusi komentar.
            </p>
          </div>
          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e3a8a] hover:text-amber-700 transition-colors"
          >
            <span>Lihat Semua Berita &amp; Keluhan</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredArticles.map((art) => (
            <Link
              key={art.id}
              href={`/berita/${art.id}`}
              className="glass-panel rounded-2xl overflow-hidden hover:shadow-lg hover:border-amber-300 noor-card-interactive flex flex-col group"
            >
              <div className="h-48 w-full overflow-hidden relative">
                <img
                  src={art.imageUrl || "/images/news-ecomasjid.jpg"}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold shadow-xs backdrop-blur-sm ${
                      art.type === "laporan"
                        ? "bg-amber-500 text-slate-950"
                        : "bg-white/95 text-[#00236f]"
                    }`}
                  >
                    {art.type === "laporan"
                      ? "Laporan / Keluhan"
                      : art.categoryTag}
                  </span>
                </div>
                {art.type === "laporan" && (
                  <div className="absolute bottom-3 right-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                        art.status === "terselesaikan"
                          ? "bg-emerald-500 text-white"
                          : "bg-rose-500 text-white"
                      }`}
                    >
                      {art.status === "terselesaikan"
                        ? "Terselesaikan"
                        : "Belum Terselesaikan"}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {formatIsoToShortDate(art.createdAt)} • Oleh{" "}
                    {art.authorName}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#1e3a8a] transition-colors mt-1 leading-snug">
                    {art.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {art.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                    {art.comments.length} Komentar
                  </span>
                  <span className="text-amber-700 font-bold group-hover:underline">
                    Baca &amp; Komentar →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        </Reveal>
      </section>

      {/* ================= 5. ABOUT DEVELOPER ================= */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 py-14 w-full" id="developer">
        <Reveal>
        <div className="glass-panel-strong rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Tim Pengembang • IDN Boarding School
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                About Developer
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Tim kontributor pengembang ekosistem platform digital Masjid
                Al-Furqon &amp; IDN Boarding School (X RPL B).
              </p>
            </div>
            <div className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Open Ecosystem &amp; Community Driven</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DEVELOPER_TEAM.map((dev) => (
              <div
                key={dev.name}
                className="p-5 rounded-2xl bg-white/85 border border-slate-200/90 text-center flex flex-col items-center hover:shadow-md hover:border-amber-300 noor-card-interactive"
              >
                <div
                  className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${dev.accent} text-white flex items-center justify-center font-extrabold text-xl mb-3 shadow-md`}
                >
                  {dev.initials}
                </div>
                <h3 className="text-sm font-bold text-slate-900">{dev.name}</h3>
                <p className="text-xs text-amber-700 font-semibold mt-0.5 flex items-center gap-1">
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{dev.role}</span>
                </p>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {dev.bio}
                </p>
              </div>
            ))}
          </div>

          {/* Collaboration Banner */}
          <div className="mt-8 pt-8 border-t border-slate-200/80 bg-gradient-to-r from-amber-500/10 via-white/70 to-sky-500/10 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 uppercase tracking-wider">
                <Handshake className="w-4 h-4" />
                <span>Kolaborasi Terbuka &amp; Riset Bersama</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Tertarik Berkontribusi atau Menghubungi Tim Pengembang?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                Kami membuka pintu bagi talenta teknologi, pegiat dakwah,
                desainer UI/UX, dan santri IDN untuk bersama-sama mengembangkan
                ekosistem digital Masjid Al-Furqon.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/gabung"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                <span>Join Komunitas</span>
              </Link>
              <a
                href="https://wa.me/6281288001122?text=Assalamu'alaikum%20Tim%20Developer%20Masjid%20Al-Furqon%20IDN"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 font-semibold text-xs shadow-sm transition-all flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp Dev</span>
              </a>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      <Footer />

      <PrayerPopupModal
        isOpen={prayerModalOpen}
        onClose={() => setPrayerModalOpen(false)}
        todaySchedule={todaySchedule}
      />
    </div>
  );
}
