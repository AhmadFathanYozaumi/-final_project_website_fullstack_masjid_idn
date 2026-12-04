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
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  ShieldCheck,
  Terminal,
  UserPlus,
  Users,
} from "lucide-react";

function InstagramIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function GitHubIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}
import type {
  AgendaItem,
  ArticleItem,
  PrayerDaySchedule,
  SessionUser,
} from "@/lib/types";
import {
  formatIsoToShortDate,
  formatReadableDate,
  ORDERED_DAYS,
} from "@/lib/date-utils";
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

interface DeveloperProfile {
  id: string;
  initials: string;
  name: string;
  role: string;
  bio: string;
  specialty: string;
  accent: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappUrl: string;
  whatsappLabel: string;
  githubHandle: string;
  githubUrl: string;
  email: string;
}

const DEVELOPER_TEAM: DeveloperProfile[] = [
  {
    id: "dev-azzam",
    initials: "AA",
    name: "Sultan Azzam Pangestu",
    role: "Lead Fullstack • X RPL B",
    bio: "Arsitek sistem jadwal sholat 7 hari terintegrasi API Kemenag, autentikasi RBAC, dan backend ZISWAF.",
    specialty: "Next.js App Router, Backend API & Database Persistence",
    accent: "from-[#1e3a8a] to-[#0284c7]",
    instagramHandle: "@azzam.rpl",
    instagramUrl: "https://instagram.com/azzam.rpl",
    whatsappUrl:
      "https://wa.me/6281345678901?text=Assalamu'alaikum%20Azzam%20Tim%20Dev%20Masjid%20IDN",
    whatsappLabel: "0813-4567-8901",
    githubHandle: "github.com/azzam-rpl",
    githubUrl: "https://github.com/AhmadFathanYozaumi/Masjid-IDN",
    email: "azzam@idn.sch.id",
  },
  {
    id: "dev-rayhan",
    initials: "MR",
    name: "Alelele",
    role: "UI/UX & Frontend",
    bio: "Perancang antarmuka Noor Luminous Sanctuary, pola geometris Islami, dan transisi responsif.",
    specialty: "Design System, Tailwind CSS & Interactive Motion",
    accent: "from-amber-500 to-amber-600",
    instagramHandle: "@rayhan.uiux",
    instagramUrl: "https://instagram.com/rayhan.uiux",
    whatsappUrl:
      "https://wa.me/6285722334455?text=Assalamu'alaikum%20Rayhan%20Tim%20Dev%20Masjid%20IDN",
    whatsappLabel: "0857-2233-4455",
    githubHandle: "github.com/rayhan-idn",
    githubUrl: "https://github.com/AhmadFathanYozaumi/Masjid-IDN",
    email: "rayhan@idn.sch.id",
  },
  {
    id: "dev-zaki",
    initials: "ZF",
    name: "Yozaumi",
    role: "Falakiyah & API",
    bio: "Penyelaras algoritma hisab waktu adzan-iqomah otomatis serta modul koreksi jadwal admin 7 hari.",
    specialty: "Prayer Time API Integration & Schedule Overrides",
    accent: "from-sky-600 to-cyan-500",
    instagramHandle: "@zaki.falak",
    instagramUrl: "https://instagram.com/zaki.falak",
    whatsappUrl:
      "https://wa.me/6281288001122?text=Assalamu'alaikum%20Zaki%20Tim%20Dev%20Masjid%20IDN",
    whatsappLabel: "0812-8800-1122",
    githubHandle: "github.com/zaki-idn",
    githubUrl: "https://github.com/AhmadFathanYozaumi/Masjid-IDN",
    email: "zaki@idn.sch.id",
  },
  {
    id: "dev-faris",
    initials: "FR",
    name: "Rafasya",
    role: "Quality & Infra",
    bio: "Pengelola keandalan alur laporan jamaah, pengujian fitur multi-role, dan manajemen kolaborasi repo.",
    specialty: "QA Testing, Security Session & Deployment",
    accent: "from-emerald-600 to-teal-500",
    instagramHandle: "@faris.infra",
    instagramUrl: "https://instagram.com/faris.infra",
    whatsappUrl:
      "https://wa.me/6281911223344?text=Assalamu'alaikum%20Faris%20Tim%20Dev%20Masjid%20IDN",
    whatsappLabel: "0819-1122-3344",
    githubHandle: "github.com/faris-idn",
    githubUrl: "https://github.com/AhmadFathanYozaumi/Masjid-IDN",
    email: "faris@idn.sch.id",
  },
  {
    id: "dev-faris",
    initials: "FR",
    name: "Damar",
    role: "Quality & Infra",
    bio: "Pengelola keandalan alur laporan jamaah, pengujian fitur multi-role, dan manajemen kolaborasi repo.",
    specialty: "QA Testing, Security Session & Deployment",
    accent: "from-emerald-600 to-teal-500",
    instagramHandle: "@faris.infra",
    instagramUrl: "https://instagram.com/faris.infra",
    whatsappUrl:
      "https://wa.me/6281911223344?text=Assalamu'alaikum%20Faris%20Tim%20Dev%20Masjid%20IDN",
    whatsappLabel: "0819-1122-3344",
    githubHandle: "github.com/faris-idn",
    githubUrl: "https://github.com/AhmadFathanYozaumi/Masjid-IDN",
    email: "faris@idn.sch.id",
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

  // Interactive Developer Spotlight State
  const [activeDevId, setActiveDevId] = useState<string>(DEVELOPER_TEAM[0].id);
  const activeDeveloper = useMemo(
    () =>
      DEVELOPER_TEAM.find((d) => d.id === activeDevId) ?? DEVELOPER_TEAM[0],
    [activeDevId]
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

      {/* ================= PAGE 1: HERO LANDING & POP UP WAKTU SHOLAT (1 FULL PAGE) ================= */}
      <section className="relative min-h-[100svh] flex items-center justify-center pt-20 pb-12 overflow-hidden">
        {/* Seamless Real Mosque Background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/images/masjid-real.jpg"
            alt="Masjid Al-Furqon & IDN Boarding School"
            className="w-full h-full object-cover object-center opacity-35 animate-hero-bg"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/60 to-[#f6f8fd]" />
          <div className="animate-glow-pulse absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(217,119,6,0.12),transparent_65%)]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 text-center flex flex-col items-center">
          {/* Live Next Prayer Pill (Opens Pop Up Waktu Sholat) */}
          <button
            type="button"
            onClick={() => setPrayerModalOpen(true)}
            style={{ animationDelay: "40ms" }}
            className="animate-hero-item noor-btn-tactile inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 hover:bg-white shadow-sm border border-slate-200/90 text-slate-700 text-xs sm:text-sm font-medium mb-5 cursor-pointer backdrop-blur-md hover:border-amber-300"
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
            className="animate-hero-item font-arabic text-2xl sm:text-4xl text-amber-800 tracking-wider mb-3"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </div>

          <div
            style={{ animationDelay: "180ms" }}
            className="animate-hero-item mb-4"
          >
            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-900 tracking-tight leading-[1.16]">
              Selamat Datang {" "}
              <span className="text-[#00236f]"></span>
            </h1>
            <p className="mt-2.5 text-base sm:text-2xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700">
              Masjid Islamic Development Network (IDN) Boarding School
            </p>
          </div>

          <p
            style={{ animationDelay: "250ms" }}
            className="animate-hero-item text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl leading-relaxed mb-7"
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
            className="animate-hero-item w-full max-w-3xl mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-center"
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
                <AnimatedCounter
                  target={24}
                  suffix=" Jam"
                  formatLocale={false}
                />
              </div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">
                Khidmat &amp; Ibadah
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PAGE 2: TENTANG MASJID & IDN (1 FULL PAGE) ================= */}
      <section
        className="min-h-[100svh] flex items-center max-w-7xl mx-auto px-6 sm:px-10 py-24 w-full"
        id="tentang"
      >
        <Reveal className="w-full">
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
                ruang ibadah dengan lingkungan pesantren yang asri dan dinamis.
                Para santri dibina menghafal Al-Qur&apos;an bersanad sekaligus
                menguasai rekayasa perangkat lunak, jaringan, serta teknologi
                digital bermanfaat bagi umat.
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
                    Halaqah Al-Qur&apos;an harian, pemanfaatan mushaf wakaf,
                    serta pembinaan akhlak santri langsung di masjid.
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
                    Jago IT, Pinter Ngaji
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Integrasi pendidikan software engineering modern dengan
                    pembiasaan sholat berjamaah dan dakwah digital.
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
                  Lingkungan Pondok Asri
                </div>
                <div className="px-3.5 py-1.5 rounded-xl glass-panel text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Maktabah &amp; Mushaf Wakaf
                </div>
                <div className="px-3.5 py-1.5 rounded-xl glass-panel text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-500" />
                  Halaqah &amp; Kajian Rutin
                </div>
              </div>
            </div>

            {/* 4-Photo Bento Grid (100% Real Photos Matched to Context) */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-56 relative group noor-card-interactive">
                  <img
                    src="/images/masjid-real.jpg"
                    alt="Masjid Al-Furqon & Halaman IDN"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/70 backdrop-blur-sm text-white text-[11px] font-medium">
                    Masjid Al-Furqon &amp; Halaman
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-44 relative group noor-card-interactive">
                  <img
                    src="/images/al%20qur'an-real.jpg"
                    alt="Maktabah & Al-Qur'an Wakaf"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/70 backdrop-blur-sm text-white text-[11px] font-medium">
                    Maktabah &amp; Al-Qur&apos;an Wakaf
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-44 relative group noor-card-interactive">
                  <img
                    src="/images/dalam%20mesjid-real.jpg"
                    alt="Ruang Sholat Utama Masjid IDN"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/70 backdrop-blur-sm text-white text-[11px] font-medium">
                    Ruang Sholat Utama
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm h-56 relative group noor-card-interactive">
                  <img
                    src="/images/halakoh-real.jpg"
                    alt="Halaqah & Tahfidz Santri IDN"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/70 backdrop-blur-sm text-white text-[11px] font-medium">
                    Halaqah &amp; Tahfidz Santri
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= PAGE 3: DAILY AGENDA BISA PILIH TANGGAL & HARI (1 FULL PAGE) ================= */}
      <section
        className="min-h-[100svh] flex items-center max-w-7xl mx-auto px-6 sm:px-10 py-24 w-full"
        id="agenda"
      >
        <Reveal className="w-full">
          <div className="glass-panel-strong rounded-3xl p-6 sm:p-9">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200/80">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Majelis Taklim &amp; Kegiatan
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Agenda Harian Masjid
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Pilih <strong>tanggal</strong> atau <strong>hari</strong>{" "}
                  untuk melihat jadwal kajian, halaqah tahfidz, dan kegiatan
                  masjid terbaru dari Admin.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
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
                  className="noor-btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white text-xs font-bold shrink-0"
                >
                  <span>Pilih Bulan &amp; Tahun Lengkap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* 7-Day Date + Day Switcher */}
            <div className="mt-5 flex flex-col gap-2.5">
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
                        {s.dayName},{" "}
                        {s.readableDate.split(" ").slice(0, 2).join(" ")}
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

            {/* Agenda Cards Grid (Max 3 cards so Section 3 fits cleanly in 1 full page) */}
            {filteredAgendas.length === 0 ? (
              <div className="mt-6 p-10 rounded-2xl bg-slate-50/80 border border-dashed border-slate-300 text-center space-y-3 animate-tab-in">
                <p className="text-sm font-bold text-slate-700">
                  Belum ada agenda terjadwal pada tanggal/hari ini.
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Coba pilih tanggal lain di atas atau buka halaman Agenda
                  lengkap untuk menelusuri bulan dan tahun lainnya.
                </p>
                <Link
                  href="/agenda"
                  className="noor-btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
                >
                  <span>Buka Kalender Agenda</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div
                key={`${agendaFilterMode}-${selectedDate}-${selectedDay}`}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 animate-tab-in"
              >
                {filteredAgendas.slice(0, 3).map((item) => {
                  const badgeColor =
                    item.category === "Lab IDN Tech"
                      ? "bg-sky-600 text-white"
                      : item.category === "Keluarga" ||
                          item.category === "Sosial"
                        ? "bg-emerald-600 text-white"
                        : "bg-amber-500 text-slate-950";
                  return (
                    <div
                      key={item.id}
                      className="group bg-white/95 border border-slate-200/90 rounded-2xl overflow-hidden hover:border-amber-400 hover:shadow-lg noor-card-interactive flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-40 w-full overflow-hidden">
                          <img
                            src={
                              item.imageUrl ||
                              "/images/shaf%20depan%20masjid-real.jpg"
                            }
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

                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div className="text-[11px] font-semibold text-amber-700">
                            {item.dayName}, {formatReadableDate(item.date)}
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#1e3a8a] transition-colors leading-snug line-clamp-2">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                            {item.description}
                          </p>
                          <div className="pt-2 flex items-center gap-3 border-t border-slate-100">
                            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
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

                      <div className="px-4 sm:px-5 pb-4 pt-2.5 flex items-center justify-between border-t border-slate-100 bg-slate-50/50">
                        <span className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-amber-600" />
                          Terjadwal DKM
                        </span>
                        <Link
                          href="/agenda"
                          className="noor-btn-tactile px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-1"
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

      {/* ================= PAGE 4: LAPORAN ARTIKEL & BERITA (1 FULL PAGE) ================= */}
      <section
        className="min-h-[100svh] flex items-center max-w-7xl mx-auto px-6 sm:px-10 py-24 w-full"
        id="berita"
      >
        <Reveal className="w-full">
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
              className="noor-btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/90 border border-slate-200 text-xs font-bold text-[#1e3a8a] hover:border-amber-300 shadow-xs"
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
                    src={art.imageUrl || "/images/masjid-real.jpg"}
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

      {/* ================= PAGE 5: INTERACTIVE ABOUT DEVELOPER & FOOTER ================= */}
      <div className="min-h-[100svh] flex flex-col justify-between pt-24">
        <section
          className="max-w-7xl mx-auto px-6 sm:px-10 py-8 w-full flex-1 flex items-center"
          id="developer"
        >
          <Reveal className="w-full">
            <div className="glass-panel-strong rounded-3xl p-6 sm:p-9 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                    Tim Pengembang • IDN Boarding School
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                    About Developer
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Pilih salah satu developer di bawah untuk melihat detail
                    keahlian dan hubungi langsung via Instagram, WhatsApp, atau
                    Email.
                  </p>
                </div>
                <div className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Klik Kartu untuk Get in Touch</span>
                </div>
              </div>

              {/* 4 Interactive Developer Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {DEVELOPER_TEAM.map((dev) => {
                  const isActive = dev.id === activeDeveloper.id;
                  return (
                    <div
                      key={dev.id}
                      onClick={() => setActiveDevId(dev.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveDevId(dev.id);
                        }
                      }}
                      className={`p-5 rounded-2xl border text-left flex flex-col justify-between gap-4 cursor-pointer noor-card-interactive ${
                        isActive
                          ? "bg-white border-amber-400 ring-2 ring-amber-400/25 shadow-md"
                          : "bg-white/80 border-slate-200/90 hover:border-sky-300"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <div
                            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${dev.accent} text-white flex items-center justify-center font-extrabold text-base shadow-sm shrink-0 transition-transform duration-200 ${
                              isActive ? "scale-105" : ""
                            }`}
                          >
                            {dev.initials}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {dev.name}
                            </h3>
                            <p className="text-[11px] text-amber-700 font-semibold flex items-center gap-1 truncate">
                              <Code2 className="w-3 h-3 shrink-0" />
                              <span className="truncate">{dev.role}</span>
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {dev.bio}
                        </p>
                      </div>

                      {/* Direct Social & Get in Touch Row per Developer */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={dev.instagramUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={`Instagram ${dev.instagramHandle}`}
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-pink-50 text-slate-600 hover:text-pink-600 flex items-center justify-center transition-colors"
                          >
                            <InstagramIcon className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={dev.whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={`WhatsApp ${dev.whatsappLabel}`}
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 flex items-center justify-center transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={dev.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title={`GitHub ${dev.githubHandle}`}
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors"
                          >
                            <GitHubIcon className="w-3.5 h-3.5" />
                          </a>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                            isActive
                              ? "bg-[#00236f] text-white"
                              : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                          }`}
                        >
                          {isActive ? "Dipilih" : "Get in Touch"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Spotlight Contact Bar for Selected Developer */}
              <div
                key={activeDeveloper.id}
                className="animate-tab-in rounded-2xl bg-gradient-to-r from-[#00236f]/5 via-white to-amber-500/10 border border-slate-200/90 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${activeDeveloper.accent} text-white flex items-center justify-center font-extrabold text-lg shadow-md shrink-0`}
                  >
                    {activeDeveloper.initials}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-slate-900">
                        {activeDeveloper.name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                        {activeDeveloper.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong className="text-[#00236f]">Fokus:</strong>{" "}
                      {activeDeveloper.specialty}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={activeDeveloper.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="noor-btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-pink-300 text-xs font-semibold text-slate-700 hover:text-pink-600 shadow-xs"
                  >
                    <InstagramIcon className="w-3.5 h-3.5 text-pink-600" />
                    <span>{activeDeveloper.instagramHandle}</span>
                  </a>

                  <a
                    href={activeDeveloper.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="noor-btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 text-xs font-semibold text-slate-700 hover:text-emerald-700 shadow-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{activeDeveloper.whatsappLabel}</span>
                  </a>

                  <a
                    href={`mailto:${activeDeveloper.email}?subject=Kolaborasi%20Website%20Masjid%20Al-Furqon%20IDN`}
                    className="noor-btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-sm"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Get in Touch</span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <Footer />
      </div>

      <PrayerPopupModal
        isOpen={prayerModalOpen}
        onClose={() => setPrayerModalOpen(false)}
        todaySchedule={todaySchedule}
      />
    </div>
  );
}
