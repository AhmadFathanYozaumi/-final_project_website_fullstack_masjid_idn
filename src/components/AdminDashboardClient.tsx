"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Newspaper,
  PlusCircle,
  RotateCcw,
  Save,
  ShieldCheck,
  Target,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import type {
  AgendaCategory,
  AgendaItem,
  ArticleItem,
  ComplaintStatus,
  PrayerDaySchedule,
  PrayerName,
  PrayerOverrideEntry,
  SessionUser,
  ZakatGoal,
  ZakatTransaction,
} from "@/lib/types";
import {
  formatIsoToShortDate,
  formatReadableDate,
  formatRupiah,
  getJakartaDateString,
  getJakartaDayName,
  INDONESIAN_MONTHS,
} from "@/lib/date-utils";

interface AdminDashboardClientProps {
  admin: SessionUser;
  initialArticles: ArticleItem[];
  initialAgendas: AgendaItem[];
  initialGoals: ZakatGoal[];
  initialTransactions: ZakatTransaction[];
  initialSchedules: PrayerDaySchedule[];
  registeredUsers: Array<{ id: string; name: string; email: string }>;
  initialTab?: string;
}

type AdminTab = "overview" | "laporan" | "agenda" | "zakat" | "sholat";

export default function AdminDashboardClient({
  admin,
  initialArticles,
  initialAgendas,
  initialGoals,
  initialTransactions,
  initialSchedules,
  registeredUsers,
  initialTab,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const validTabs: AdminTab[] = [
    "overview",
    "laporan",
    "agenda",
    "zakat",
    "sholat",
  ];
  const resolvedTab: AdminTab = validTabs.includes(initialTab as AdminTab)
    ? (initialTab as AdminTab)
    : "overview";

  const [activeTab, setActiveTab] = useState<AdminTab>(resolvedTab);

  const [articles, setArticles] = useState<ArticleItem[]>(initialArticles);
  const [agendas, setAgendas] = useState<AgendaItem[]>(initialAgendas);
  const [goals, setGoals] = useState<ZakatGoal[]>(initialGoals);
  const [transactions, setTransactions] =
    useState<ZakatTransaction[]>(initialTransactions);
  const [schedules, setSchedules] =
    useState<PrayerDaySchedule[]>(initialSchedules);

  // Strict split: News only for Admin Overview, Laporan only for Laporan Service
  const newsOnlyArticles = useMemo(
    () => articles.filter((a) => a.type === "news"),
    [articles]
  );
  const laporanOnlyArticles = useMemo(
    () => articles.filter((a) => a.type === "laporan"),
    [articles]
  );
  const pendingLaporanCount = useMemo(
    () =>
      laporanOnlyArticles.filter((a) => a.status !== "terselesaikan").length,
    [laporanOnlyArticles]
  );

  // Laporan Service state
  const [laporanFilter, setLaporanFilter] = useState<
    "all" | "belum_terselesaikan" | "terselesaikan"
  >("all");
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [updatingLaporanId, setUpdatingLaporanId] = useState<string | null>(
    null
  );

  const filteredLaporan = useMemo(() => {
    if (laporanFilter === "all") return laporanOnlyArticles;
    return laporanOnlyArticles.filter((l) => l.status === laporanFilter);
  }, [laporanOnlyArticles, laporanFilter]);

  // Create Agenda state (Hari, Tanggal, Bulan, Tahun + jam/kapan)
  const defaultAgendaDate = getJakartaDateString(0);
  const [agendaDate, setAgendaDate] = useState(defaultAgendaDate);
  const [agendaTitle, setAgendaTitle] = useState("");
  const [agendaTimeRange, setAgendaTimeRange] = useState("18:30 - 20:00 WIB");
  const [agendaSpeaker, setAgendaSpeaker] = useState("");
  const [agendaLocation, setAgendaLocation] = useState("Ruang Sholat Utama");
  const [agendaCategory, setAgendaCategory] =
    useState<AgendaCategory>("Kajian");
  const [agendaAudience, setAgendaAudience] = useState("Terbuka Umum");
  const [agendaDesc, setAgendaDesc] = useState("");
  const [agendaSubmitting, setAgendaSubmitting] = useState(false);
  const [agendaFeedback, setAgendaFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  const [agYear, agMonth, agDay] = agendaDate.split("-").map(Number);

  function updateAgendaDatePart(part: "y" | "m" | "d", val: number) {
    const y = part === "y" ? val : agYear || 2026;
    const m = part === "m" ? val : agMonth || 11;
    const maxDays = new Date(y, m, 0).getDate();
    const d = Math.min(maxDays, part === "d" ? val : agDay || 1);
    setAgendaDate(
      `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    );
  }

  // Maintenance Zakat state
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalDesc, setNewGoalDesc] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("20000000");
  const [goalFeedback, setGoalFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);
  const [editingGoalTargets, setEditingGoalTargets] = useState<
    Record<string, string>
  >({});

  // Admin add progress from user contribution
  const [progGoalId, setProgGoalId] = useState(initialGoals[0]?.id ?? "");
  const [progDonorName, setProgDonorName] = useState(
    registeredUsers[0]?.name ?? ""
  );
  const [progAmount, setProgAmount] = useState("500000");
  const [progMethod, setProgMethod] = useState("Transfer BSI ZISWAF");
  const [progNote, setProgNote] = useState("");
  const [progFeedback, setProgFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  // Jadwal Sholat Setting state (7 days)
  const [selectedPrayerDate, setSelectedPrayerDate] = useState(
    initialSchedules[0]?.date ?? ""
  );
  const activeSchedule = useMemo(
    () =>
      schedules.find((s) => s.date === selectedPrayerDate) ?? schedules[0],
    [schedules, selectedPrayerDate]
  );

  const [prayerDraft, setPrayerDraft] = useState<
    Record<PrayerName, { adzan: string; iqomah: string; imam: string; lokasi: string }>
  >(() => {
    const map = {} as Record<
      PrayerName,
      { adzan: string; iqomah: string; imam: string; lokasi: string }
    >;
    initialSchedules[0]?.prayers.forEach((p) => {
      map[p.name] = {
        adzan: p.adzan,
        iqomah: p.iqomah,
        imam: p.imam,
        lokasi: p.lokasi,
      };
    });
    return map;
  });

  const [prayerSaving, setPrayerSaving] = useState(false);
  const [prayerFeedback, setPrayerFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  useEffect(() => {
    if (!activeSchedule) return;
    const nextMap = {} as Record<
      PrayerName,
      { adzan: string; iqomah: string; imam: string; lokasi: string }
    >;
    activeSchedule.prayers.forEach((p) => {
      nextMap[p.name] = {
        adzan: p.adzan,
        iqomah: p.iqomah,
        imam: p.imam,
        lokasi: p.lokasi,
      };
    });
    setPrayerDraft(nextMap);
  }, [activeSchedule]);

  const totalZakatCollected = useMemo(
    () => goals.reduce((s, g) => s + g.collectedAmount, 0),
    [goals]
  );
  const totalZakatTarget = useMemo(
    () => goals.reduce((s, g) => s + g.targetAmount, 0),
    [goals]
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleToggleLaporanStatus(
    id: string,
    status: ComplaintStatus
  ) {
    setUpdatingLaporanId(id);
    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          adminNote: adminNotes[id],
        }),
      });
      const data = (await res.json()) as { article?: ArticleItem };
      if (res.ok && data.article) {
        setArticles((prev) =>
          prev.map((a) => (a.id === id ? data.article! : a))
        );
        router.refresh();
      }
    } finally {
      setUpdatingLaporanId(null);
    }
  }

  async function handleCreateAgenda(e: React.FormEvent) {
    e.preventDefault();
    setAgendaFeedback(null);
    setAgendaSubmitting(true);
    try {
      const res = await fetch("/api/agendas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: agendaTitle,
          description: agendaDesc,
          date: agendaDate,
          timeRange: agendaTimeRange,
          speaker: agendaSpeaker,
          location: agendaLocation,
          category: agendaCategory,
          audience: agendaAudience,
        }),
      });
      const data = (await res.json()) as {
        agenda?: AgendaItem;
        error?: string;
      };
      if (!res.ok || !data.agenda) {
        setAgendaFeedback({
          ok: false,
          msg: data.error || "Gagal membuat agenda.",
        });
        return;
      }
      setAgendas((prev) =>
        [data.agenda!, ...prev].sort((a, b) => a.date.localeCompare(b.date))
      );
      setAgendaTitle("");
      setAgendaDesc("");
      setAgendaSpeaker("");
      setAgendaFeedback({
        ok: true,
        msg: `Agenda "${data.agenda.title}" (${data.agenda.dayName}, ${formatReadableDate(
          data.agenda.date
        )}) berhasil dibuat dan langsung tampil di Halaman User & Dashboard User!`,
      });
      router.refresh();
    } catch {
      setAgendaFeedback({ ok: false, msg: "Terjadi kesalahan jaringan." });
    } finally {
      setAgendaSubmitting(false);
    }
  }

  async function handleDeleteAgenda(id: string) {
    const res = await fetch(`/api/agendas?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAgendas((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    }
  }

  async function handleCreateGoal(e: React.FormEvent) {
    e.preventDefault();
    setGoalFeedback(null);
    const res = await fetch("/api/zakat", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create",
        title: newGoalTitle,
        description: newGoalDesc,
        targetAmount: Number(newGoalTarget),
      }),
    });
    const data = (await res.json()) as { goal?: ZakatGoal; error?: string };
    if (!res.ok || !data.goal) {
      setGoalFeedback({
        ok: false,
        msg: data.error || "Gagal menambah Goal Zakat.",
      });
      return;
    }
    setGoals((prev) => [data.goal!, ...prev]);
    setProgGoalId(data.goal.id);
    setNewGoalTitle("");
    setNewGoalDesc("");
    setGoalFeedback({
      ok: true,
      msg: `Goal Zakat "${data.goal.title}" (${formatRupiah(
        data.goal.targetAmount
      )}) berhasil ditambahkan dan tampil di Dashboard User!`,
    });
    router.refresh();
  }

  async function handleUpdateGoalTarget(goalId: string) {
    const val = Number(editingGoalTargets[goalId]);
    if (!val || val < 100_000) return;
    const res = await fetch("/api/zakat", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update",
        goalId,
        targetAmount: val,
      }),
    });
    const data = (await res.json()) as { goal?: ZakatGoal };
    if (res.ok && data.goal) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? data.goal! : g)));
      setGoalFeedback({
        ok: true,
        msg: `Target Goal "${data.goal.title}" diperbarui menjadi ${formatRupiah(
          data.goal.targetAmount
        )}.`,
      });
      router.refresh();
    }
  }

  async function handleAdminAddProgress(e: React.FormEvent) {
    e.preventDefault();
    setProgFeedback(null);
    const matchedUser = registeredUsers.find((u) => u.name === progDonorName);
    const res = await fetch("/api/zakat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        goalId: progGoalId,
        donorName: progDonorName,
        donorUserId: matchedUser?.id,
        amount: Number(progAmount),
        method: progMethod,
        note: progNote,
      }),
    });
    const data = (await res.json()) as {
      goal?: ZakatGoal;
      transaction?: ZakatTransaction;
      error?: string;
    };
    if (!res.ok || !data.goal || !data.transaction) {
      setProgFeedback({
        ok: false,
        msg: data.error || "Gagal menambahkan progress zakat.",
      });
      return;
    }
    setGoals((prev) =>
      prev.map((g) => (g.id === data.goal!.id ? data.goal! : g))
    );
    setTransactions((prev) => [data.transaction!, ...prev]);
    setProgNote("");
    setProgFeedback({
      ok: true,
      msg: `Progress zakat dari ${data.transaction.donorName} sebesar ${formatRupiah(
        data.transaction.amount
      )} berhasil ditambahkan!`,
    });
    router.refresh();
  }

  async function handleSavePrayerSettings() {
    if (!activeSchedule) return;
    setPrayerSaving(true);
    setPrayerFeedback(null);
    try {
      const slots: Partial<Record<PrayerName, PrayerOverrideEntry>> = {};
      (Object.keys(prayerDraft) as PrayerName[]).forEach((name) => {
        slots[name] = prayerDraft[name];
      });
      const res = await fetch("/api/prayer-times", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: activeSchedule.date,
          slots,
        }),
      });
      const data = (await res.json()) as {
        schedules?: PrayerDaySchedule[];
        error?: string;
      };
      if (!res.ok || !data.schedules) {
        setPrayerFeedback({
          ok: false,
          msg: data.error || "Gagal menyimpan jadwal sholat.",
        });
        return;
      }
      setSchedules(data.schedules);
      setPrayerFeedback({
        ok: true,
        msg: `Jadwal sholat ${activeSchedule.dayName}, ${activeSchedule.readableDate} berhasil diperbarui & langsung aktif di halaman publik!`,
      });
      router.refresh();
    } finally {
      setPrayerSaving(false);
    }
  }

  async function handleResetPrayerSettings() {
    if (!activeSchedule) return;
    setPrayerSaving(true);
    setPrayerFeedback(null);
    try {
      const res = await fetch("/api/prayer-times", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: activeSchedule.date,
          reset: true,
        }),
      });
      const data = (await res.json()) as { schedules?: PrayerDaySchedule[] };
      if (res.ok && data.schedules) {
        setSchedules(data.schedules);
        setPrayerFeedback({
          ok: true,
          msg: `Jadwal ${activeSchedule.dayName}, ${activeSchedule.readableDate} dikembalikan ke data otomatis API.`,
        });
        router.refresh();
      }
    } finally {
      setPrayerSaving(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left Sidebar Navigation (Admin Dashboard) */}
      <aside className="md:w-64 lg:w-76 shrink-0 bg-white/88 backdrop-blur-xl border-b md:border-b-0 md:border-r border-slate-200/80 p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00236f] to-[#1e3a8a] flex items-center justify-center text-amber-300 shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-slate-900 block leading-tight">
                Masjid Al-Furqon
              </span>
              <span className="text-[11px] font-bold text-[#1e3a8a]">
                Admin DKM Panel
              </span>
            </div>
          </Link>

          {/* Admin Identity Badge */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200/90 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1e3a8a] text-white font-extrabold flex items-center justify-center shrink-0">
              AD
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-slate-900 truncate">
                {admin.name}
              </div>
              <div className="text-[11px] text-[#00236f] font-semibold truncate">
                Administrator DKM
              </div>
            </div>
          </div>

          {/* Left Menu Options per PDF Point 5 */}
          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "bg-[#1e3a8a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <LayoutDashboard className="w-4 h-4" />
                <span>Halaman Awal &amp; News</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] ${
                  activeTab === "overview"
                    ? "bg-white/20 text-white"
                    : "bg-sky-50 text-[#1e3a8a]"
                }`}
              >
                {newsOnlyArticles.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("laporan")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "laporan"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <Wrench className="w-4 h-4" />
                <span>Laporan Service</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  pendingLaporanCount > 0
                    ? "bg-rose-500 text-white"
                    : "bg-emerald-500 text-white"
                }`}
              >
                {pendingLaporanCount} Baru
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("agenda")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "agenda"
                  ? "bg-[#1e3a8a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <CalendarPlus className="w-4 h-4" />
                <span>Create Agenda</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] ${
                  activeTab === "agenda"
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {agendas.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("zakat")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "zakat"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <HeartHandshake className="w-4 h-4" />
                <span>Maintenance Zakat</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] ${
                  activeTab === "zakat"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {goals.length} Goal
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("sholat")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "sholat"
                  ? "bg-[#1e3a8a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <Clock className="w-4 h-4" />
                <span>Jadwal Sholat Setting</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] ${
                  activeTab === "sholat"
                    ? "bg-white/20 text-white"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                7 Hari
              </span>
            </button>
          </nav>

          {/* Public Links */}
          <div className="pt-4 border-t border-slate-200/80 space-y-1.5">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Preview Halaman Publik
            </p>
            <Link
              href="/"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Home className="w-4 h-4 text-slate-400" />
              <span>Landing Page Utama</span>
            </Link>
            <Link
              href="/waktu-sholat"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Clock className="w-4 h-4 text-slate-400" />
              <span>Waktu Sholat Publik</span>
            </Link>
            <Link
              href="/agenda"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Daily Agenda Publik</span>
            </Link>
            <Link
              href="/berita"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Newspaper className="w-4 h-4 text-slate-400" />
              <span>Berita &amp; Keluhan Publik</span>
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Admin</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        <div key={activeTab} className="space-y-8 animate-tab-in">
        {/* ================= TAB 1: HALAMAN AWAL DASHBOARD ADMIN (HI ADMIN + NEWS ONLY) ================= */}
        {activeTab === "overview" && (
          <>
            <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 border border-sky-200 text-[#00236f] text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Dashboard Admin DKM Masjid Al-Furqon</span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Hi, {admin.name}!
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Selamat bertugas mengelola Masjid Al-Furqon &amp; IDN. Di
                  halaman awal ini tampil artikel kiriman user yang berbentuk{" "}
                  <strong>News / Berita</strong>, sedangkan keluhan fasilitas
                  dikelola terpisah di menu <strong>Laporan Service</strong>.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab("laporan")}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm cursor-pointer"
                >
                  Cek Laporan Service ({pendingLaporanCount})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("agenda")}
                  className="px-4 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  + Create Agenda
                </button>
              </div>
            </section>

            {/* Admin Metrics */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <span className="text-xs font-bold text-slate-500">
                  Artikel News dari User
                </span>
                <div className="text-2xl font-extrabold text-[#00236f]">
                  {newsOnlyArticles.length}
                </div>
                <p className="text-[11px] text-slate-500">
                  Tampil di halaman awal ini
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <span className="text-xs font-bold text-slate-500">
                  Laporan Service Pending
                </span>
                <div className="text-2xl font-extrabold text-rose-600">
                  {pendingLaporanCount}
                </div>
                <p className="text-[11px] text-slate-500">
                  Dari total {laporanOnlyArticles.length} laporan keluhan
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <span className="text-xs font-bold text-slate-500">
                  Total Agenda Terjadwal
                </span>
                <div className="text-2xl font-extrabold text-amber-600">
                  {agendas.length}
                </div>
                <p className="text-[11px] text-slate-500">
                  Aktif di halaman publik &amp; user
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <span className="text-xs font-bold text-slate-500">
                  Total Zakat Terkumpul
                </span>
                <div className="text-2xl font-extrabold text-emerald-700">
                  {formatRupiah(totalZakatCollected)}
                </div>
                <p className="text-[11px] text-slate-500">
                  Dari target {formatRupiah(totalZakatTarget)}
                </p>
              </div>
            </section>

            {/* NEWS ONLY FEED (Strictly NOT showing Laporan/Keluhan here per PDF Point 5) */}
            <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-[#1e3a8a]" />
                    <span>Berita (News) Masuk dari User</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Menampilkan khusus artikel bertipe <strong>News</strong>.
                    Artikel bertipe <strong>Laporan / Keluhan</strong> otomatis
                    masuk ke menu sebelah kiri: <em>Laporan Service</em>.
                  </p>
                </div>
                <Link
                  href="/berita"
                  className="text-xs font-bold text-[#1e3a8a] hover:underline shrink-0"
                >
                  Lihat Halaman Berita Publik →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {newsOnlyArticles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/berita/${art.id}`}
                    className="p-5 rounded-2xl bg-white/90 border border-slate-200 hover:border-[#1e3a8a] transition-all flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="px-2.5 py-0.5 rounded bg-sky-50 text-[#00236f] font-bold">
                          News • {art.categoryTag}
                        </span>
                        <span className="text-slate-400">
                          {formatIsoToShortDate(art.createdAt)}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-2">
                        {art.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                        {art.summary}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Oleh {art.authorName}</span>
                      <span className="font-bold text-[#1e3a8a]">
                        {art.comments.length} Komentar • Baca →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ================= TAB 2: LAPORAN SERVICE (KHUSUS LAPORAN/KELUHAN) ================= */}
        {activeTab === "laporan" && (
          <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Menu Admin • Tindak Lanjut Fasilitas
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Laporan Service (Khusus Keluhan User)
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Hanya menampilkan artikel yang dibuat user dalam bentuk{" "}
                  <strong>Laporan / Keluhan</strong>. Ubah status menjadi{" "}
                  <em>Terselesaikan</em> setelah ditangani agar jamaah melihat
                  progresnya di halaman Berita &amp; Laporan.
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                {(
                  [
                    ["all", `Semua (${laporanOnlyArticles.length})`],
                    [
                      "belum_terselesaikan",
                      `Belum Selesai (${pendingLaporanCount})`,
                    ],
                    [
                      "terselesaikan",
                      `Terselesaikan (${
                        laporanOnlyArticles.length - pendingLaporanCount
                      })`,
                    ],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setLaporanFilter(val)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      laporanFilter === val
                        ? "bg-[#1e3a8a] text-white border-[#1e3a8a]"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredLaporan.length === 0 ? (
              <p className="text-xs text-slate-500">
                Tidak ada laporan keluhan pada filter ini.
              </p>
            ) : (
              <div className="space-y-4">
                {filteredLaporan.map((item) => {
                  const isSolved = item.status === "terselesaikan";
                  return (
                    <div
                      key={item.id}
                      className="p-5 sm:p-6 rounded-2xl bg-white/95 border border-slate-200/90 space-y-4 shadow-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                              {item.categoryTag}
                            </span>
                            <span className="text-slate-500">
                              Pelapor: <strong>{item.authorName}</strong> •{" "}
                              {formatIsoToShortDate(item.createdAt)}
                            </span>
                            {item.locationDetail && (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                <MapPin className="w-3 h-3" />
                                {item.locationDetail}
                              </span>
                            )}
                          </div>
                          <Link
                            href={`/berita/${item.id}`}
                            className="text-base font-extrabold text-slate-900 hover:text-[#1e3a8a] block"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                            {item.content}
                          </p>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                            isSolved
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {isSolved ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5" />
                          )}
                          {isSolved ? "Terselesaikan" : "Belum Terselesaikan"}
                        </span>
                      </div>

                      {item.adminNote && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                          <strong>Catatan Penanganan:</strong>{" "}
                          {item.adminNote}
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <input
                          type="text"
                          value={adminNotes[item.id] ?? item.adminNote ?? ""}
                          onChange={(e) =>
                            setAdminNotes((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Tambahkan catatan perbaikan / tindak lanjut Admin..."
                          className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={updatingLaporanId === item.id}
                            onClick={() =>
                              handleToggleLaporanStatus(
                                item.id,
                                "terselesaikan"
                              )
                            }
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            Tandai Terselesaikan
                          </button>
                          <button
                            type="button"
                            disabled={updatingLaporanId === item.id}
                            onClick={() =>
                              handleToggleLaporanStatus(
                                item.id,
                                "belum_terselesaikan"
                              )
                            }
                            className="px-4 py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            Belum Selesai
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ================= TAB 3: CREATE AGENDA ================= */}
        {activeTab === "agenda" && (
          <div className="space-y-6">
            <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#1e3a8a]">
                  Menu Admin • Penjadwalan Masjid
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Create Agenda Masjid
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Pilih <strong>tanggal, hari, bulan, tahun</strong> dan waktu
                  pelaksanaan. Agenda yang dibuat otomatis muncul di Halaman
                  Utama, Halaman Daily Agenda, dan Dashboard User.
                </p>
              </div>

              <form onSubmit={handleCreateAgenda} className="space-y-4">
                {/* Explicit Tanggal, Bulan, Tahun + Hari Preview */}
                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/80 grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tanggal
                    </label>
                    <select
                      value={agDay}
                      onChange={(e) =>
                        updateAgendaDatePart("d", Number(e.target.value))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900"
                    >
                      {Array.from(
                        {
                          length: new Date(
                            agYear || 2026,
                            agMonth || 11,
                            0
                          ).getDate(),
                        },
                        (_, i) => i + 1
                      ).map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Bulan
                    </label>
                    <select
                      value={agMonth}
                      onChange={(e) =>
                        updateAgendaDatePart("m", Number(e.target.value))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900"
                    >
                      {INDONESIAN_MONTHS.map((m, idx) => (
                        <option key={m} value={idx + 1}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tahun
                    </label>
                    <select
                      value={agYear}
                      onChange={(e) =>
                        updateAgendaDatePart("y", Number(e.target.value))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900"
                    >
                      {[2025, 2026, 2027, 2028].map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Atau Kalender
                    </label>
                    <input
                      type="date"
                      value={agendaDate}
                      onChange={(e) => setAgendaDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl bg-[#1e3a8a] text-white text-center">
                    <span className="text-[10px] uppercase tracking-wider text-sky-200 block">
                      Hari Terpilih
                    </span>
                    <span className="text-xs font-extrabold">
                      {getJakartaDayName(agendaDate)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Judul Agenda
                    </label>
                    <input
                      type="text"
                      required
                      value={agendaTitle}
                      onChange={(e) => setAgendaTitle(e.target.value)}
                      placeholder="Contoh: Kajian Tafsir Tematik & Workshop Santri"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jam Pelaksanaan (Kapan)
                    </label>
                    <input
                      type="text"
                      required
                      value={agendaTimeRange}
                      onChange={(e) => setAgendaTimeRange(e.target.value)}
                      placeholder="18:30 - 20:00 WIB"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pemateri / Penanggung Jawab
                    </label>
                    <input
                      type="text"
                      required
                      value={agendaSpeaker}
                      onChange={(e) => setAgendaSpeaker(e.target.value)}
                      placeholder="Ust. Ahmad Fauzan"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Lokasi
                    </label>
                    <input
                      type="text"
                      required
                      value={agendaLocation}
                      onChange={(e) => setAgendaLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kategori Agenda
                    </label>
                    <select
                      value={agendaCategory}
                      onChange={(e) =>
                        setAgendaCategory(e.target.value as AgendaCategory)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    >
                      <option value="Kajian">Kajian</option>
                      <option value="Lab IDN Tech">Lab IDN Tech</option>
                      <option value="Tahfidz">Tahfidz</option>
                      <option value="Keluarga">Keluarga</option>
                      <option value="Sosial">Sosial</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Deskripsi Kegiatan
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={agendaDesc}
                      onChange={(e) => setAgendaDesc(e.target.value)}
                      placeholder="Jelaskan materi kajian, agenda kegiatan, atau catatan untuk peserta..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Peserta / Keterangan
                    </label>
                    <input
                      type="text"
                      value={agendaAudience}
                      onChange={(e) => setAgendaAudience(e.target.value)}
                      placeholder="Terbuka Umum"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {agendaFeedback && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs font-semibold ${
                      agendaFeedback.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {agendaFeedback.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={agendaSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white font-bold text-xs shadow-md cursor-pointer disabled:opacity-50"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>
                    {agendaSubmitting
                      ? "Menyimpan Agenda..."
                      : "Buat & Publikasikan Agenda"}
                  </span>
                </button>
              </form>
            </section>

            {/* Existing Agendas List */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Daftar Agenda Terdaftar ({agendas.length})
              </h2>
              <div className="space-y-2.5">
                {agendas.map((ag) => (
                  <div
                    key={ag.id}
                    className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                          {ag.category}
                        </span>
                        <span className="font-bold text-[#00236f]">
                          {ag.dayName}, {formatReadableDate(ag.date)}
                        </span>
                        <span className="font-mono text-slate-500">
                          {ag.timeRange}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-1">
                        {ag.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {ag.speaker} • {ag.location}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAgenda(ag.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 4: MAINTENANCE ZAKAT ================= */}
        {activeTab === "zakat" && (
          <div className="space-y-6">
            {/* Overview & Active Goals */}
            <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Menu Admin • Pengelolaan ZISWAF
                  </span>
                  <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                    Maintenance Zakat
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Pantau total zakat terkumpul, atur atau tambah{" "}
                    <strong>Goal Zakat</strong> yang muncul di Dashboard User,
                    tambahkan progress sesuai pemberian user, dan lihat siapa
                    saja pengirimnya.
                  </p>
                </div>
                <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                    Total Zakat Terkumpul
                  </span>
                  <span className="text-xl font-extrabold text-emerald-800">
                    {formatRupiah(totalZakatCollected)}
                  </span>
                </div>
              </div>

              {/* Goal List + Quick Target Editor */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {goals.map((g) => {
                  const pct = Math.min(
                    100,
                    Math.round((g.collectedAmount / g.targetAmount) * 100)
                  );
                  return (
                    <div
                      key={g.id}
                      className="p-5 rounded-2xl bg-white/95 border border-slate-200 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-slate-900">
                            {g.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {g.description}
                          </p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                          {pct}%
                        </span>
                      </div>

                      <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-[width] duration-700 ease-out"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-emerald-700">
                          Terkumpul: {formatRupiah(g.collectedAmount)}
                        </span>
                        <span className="text-slate-600">
                          Goal: {formatRupiah(g.targetAmount)}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                        <input
                          type="number"
                          min={100000}
                          step={500000}
                          placeholder="Ubah target nominal..."
                          value={editingGoalTargets[g.id] ?? ""}
                          onChange={(e) =>
                            setEditingGoalTargets((prev) => ({
                              ...prev,
                              [g.id]: e.target.value,
                            }))
                          }
                          className="flex-1 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateGoalTarget(g.id)}
                          className="px-3 py-1.5 rounded-xl bg-[#1e3a8a] text-white text-xs font-bold cursor-pointer"
                        >
                          Update Goal
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Two Forms Side by Side: (1) Tambah Goal Zakat Baru, (2) Tambahkan Progress Zakat dari User */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Form 1: Tambah Goal Zakat */}
              <form
                onSubmit={handleCreateGoal}
                className="glass-panel-strong rounded-3xl p-6 space-y-4"
              >
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#1e3a8a]" />
                  <span>Tambah Goal Zakat Baru</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Goal baru ini otomatis muncul di halaman{" "}
                  <strong>Beri Zakat</strong> pada Dashboard User.
                </p>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Program / Goal Zakat
                  </label>
                  <input
                    type="text"
                    required
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    placeholder="Contoh: Renovasi & Karpet Baru Masjid Al-Furqon"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target Nominal Goal (Rupiah)
                  </label>
                  <input
                    type="number"
                    required
                    min={100000}
                    step={100000}
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Deskripsi Singkat Program
                  </label>
                  <textarea
                    rows={2}
                    value={newGoalDesc}
                    onChange={(e) => setNewGoalDesc(e.target.value)}
                    placeholder="Penjelasan penyaluran dana zakat..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900"
                  />
                </div>

                {goalFeedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-semibold ${
                      goalFeedback.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {goalFeedback.msg}
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white text-xs font-bold cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Simpan Goal Zakat Baru</span>
                </button>
              </form>

              {/* Form 2: Tambahkan Progress Sesuai Pemberian User */}
              <form
                onSubmit={handleAdminAddProgress}
                className="glass-panel-strong rounded-3xl p-6 space-y-4"
              >
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-emerald-600" />
                  <span>Tambahkan Progress Zakat User</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Catat atau tambahkan progress zakat sesuai jumlah nominal yang
                  diberikan user secara langsung / transfer manual.
                </p>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pilih Program Goal Zakat
                  </label>
                  <select
                    value={progGoalId}
                    onChange={(e) => setProgGoalId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900"
                  >
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Pengirim / User
                    </label>
                    <input
                      type="text"
                      list="registered-users-list"
                      required
                      value={progDonorName}
                      onChange={(e) => setProgDonorName(e.target.value)}
                      placeholder="Pilih atau ketik nama muzakki"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900"
                    />
                    <datalist id="registered-users-list">
                      {registeredUsers.map((u) => (
                        <option key={u.id} value={u.name} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nominal Diberikan (Rupiah)
                    </label>
                    <input
                      type="number"
                      required
                      min={1000}
                      step={1000}
                      value={progAmount}
                      onChange={(e) => setProgAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Metode
                    </label>
                    <select
                      value={progMethod}
                      onChange={(e) => setProgMethod(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900"
                    >
                      <option>Transfer BSI ZISWAF</option>
                      <option>QRIS Masjid Al-Furqon</option>
                      <option>Tunai Sekretariat DKM</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Catatan (Opsional)
                    </label>
                    <input
                      type="text"
                      value={progNote}
                      onChange={(e) => setProgNote(e.target.value)}
                      placeholder="Zakat Mal / Infaq"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900"
                    />
                  </div>
                </div>

                {progFeedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-semibold ${
                      progFeedback.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {progFeedback.msg}
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambahkan Progress Zakat</span>
                </button>
              </form>
            </div>

            {/* Full Donor List ("Siapa Saja yang Terkirim") */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-600" />
                  <span>
                    Daftar Pengirim Zakat Terkirim ({transactions.length})
                  </span>
                </h2>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-3 pr-4">Nama Pengirim</th>
                      <th className="py-3 pr-4">Program Goal Zakat</th>
                      <th className="py-3 pr-4">Nominal</th>
                      <th className="py-3 pr-4">Metode &amp; Sumber</th>
                      <th className="py-3">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-white/60">
                        <td className="py-3 pr-4">
                          <div className="font-bold text-slate-900">
                            {tx.donorName}
                          </div>
                          {tx.donorEmail && (
                            <div className="text-[11px] text-slate-400">
                              {tx.donorEmail}
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-slate-700 font-medium">
                          {tx.goalTitle}
                        </td>
                        <td className="py-3 pr-4 font-extrabold text-emerald-700">
                          {formatRupiah(tx.amount)}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="text-slate-700">{tx.method}</div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                            Input:{" "}
                            {tx.recordedBy === "admin" ? "Admin DKM" : "User"}
                          </span>
                        </td>
                        <td className="py-3 text-slate-500">
                          {formatIsoToShortDate(tx.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 5: JADWAL SHOLAT SETTING (7 HARI KEDEPAN) ================= */}
        {activeTab === "sholat" && activeSchedule && (
          <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#1e3a8a]">
                  Menu Admin • Koreksi Jadwal Sholat API
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Jadwal Sholat Setting (7 Hari Ke Depan)
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Jadwal default diambil otomatis dari API. Jika terdapat
                  kesalahan atau penyesuaian Imam/Iqomah/Lokasi masjid, Admin
                  dapat mengubah jadwal hingga <strong>7 hari ke depan</strong>.
                </p>
              </div>
              <Link
                href="/waktu-sholat"
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1e3a8a] hover:border-amber-400 shrink-0"
              >
                Lihat Hasil di Halaman Publik →
              </Link>
            </div>

            {/* 7-Day Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {schedules.map((day, idx) => {
                const isSelected = day.date === activeSchedule.date;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => {
                      setSelectedPrayerDate(day.date);
                      setPrayerFeedback(null);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-amber-50 border-amber-400 shadow-sm"
                        : "bg-white/90 border-slate-200 hover:border-sky-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold text-slate-900">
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
                    <div
                      className={`text-[10px] font-bold mt-1.5 ${
                        day.source === "Disesuaikan Admin"
                          ? "text-amber-700"
                          : "text-sky-700"
                      }`}
                    >
                      • {day.source}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Editable 5 Prayer Rows */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">
                  Pengaturan: {activeSchedule.dayName},{" "}
                  {activeSchedule.readableDate}
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  Sumber saat ini: <strong>{activeSchedule.source}</strong>
                </span>
              </div>

              <div className="space-y-3">
                {activeSchedule.prayers.map((slot) => {
                  const row = prayerDraft[slot.name] ?? {
                    adzan: slot.adzan,
                    iqomah: slot.iqomah,
                    imam: slot.imam,
                    lokasi: slot.lokasi,
                  };
                  return (
                    <div
                      key={slot.name}
                      className="p-4 rounded-2xl bg-white/95 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                    >
                      <div className="sm:col-span-2">
                        <span className="text-sm font-extrabold text-[#00236f] block">
                          {slot.name}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {slot.isOverridden ? "Override Aktif" : "Default API"}
                        </span>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Adzan
                        </label>
                        <input
                          type="time"
                          value={row.adzan}
                          onChange={(e) =>
                            setPrayerDraft((prev) => ({
                              ...prev,
                              [slot.name]: { ...row, adzan: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Iqomah
                        </label>
                        <input
                          type="time"
                          value={row.iqomah}
                          onChange={(e) =>
                            setPrayerDraft((prev) => ({
                              ...prev,
                              [slot.name]: { ...row, iqomah: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-amber-700"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Imam
                        </label>
                        <input
                          type="text"
                          value={row.imam}
                          onChange={(e) =>
                            setPrayerDraft((prev) => ({
                              ...prev,
                              [slot.name]: { ...row, imam: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                          Lokasi
                        </label>
                        <input
                          type="text"
                          value={row.lokasi}
                          onChange={(e) =>
                            setPrayerDraft((prev) => ({
                              ...prev,
                              [slot.name]: { ...row, lokasi: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {prayerFeedback && (
                <div
                  className={`p-3.5 rounded-xl border text-xs font-semibold ${
                    prayerFeedback.ok
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-rose-50 border-rose-200 text-rose-700"
                  }`}
                >
                  {prayerFeedback.msg}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={prayerSaving}
                  onClick={handleSavePrayerSettings}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {prayerSaving
                      ? "Menyimpan..."
                      : "Simpan Pengaturan Hari Ini"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={prayerSaving}
                  onClick={handleResetPrayerSettings}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset ke Otomatis API</span>
                </button>
              </div>
            </div>
          </section>
        )}
        </div>
      </main>
    </div>
  );
}
