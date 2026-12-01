"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Newspaper,
  PenSquare,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import type {
  AgendaItem,
  ArticleItem,
  ArticleType,
  SessionUser,
  ZakatGoal,
  ZakatTransaction,
} from "@/lib/types";
import {
  formatIsoToShortDate,
  formatReadableDate,
  formatRupiah,
} from "@/lib/date-utils";

interface UserDashboardClientProps {
  user: SessionUser;
  initialArticles: ArticleItem[];
  initialAgendas: AgendaItem[];
  initialGoals: ZakatGoal[];
  initialMyTransactions: ZakatTransaction[];
  initialTab?: string;
}

type UserTab = "overview" | "article" | "zakat";

const ZAKAT_PRESETS = [50_000, 100_000, 250_000, 500_000, 1_000_000];

export default function UserDashboardClient({
  user,
  initialArticles,
  initialAgendas,
  initialGoals,
  initialMyTransactions,
  initialTab,
}: UserDashboardClientProps) {
  const router = useRouter();
  const resolvedTab: UserTab =
    initialTab === "article" || initialTab === "zakat"
      ? initialTab
      : "overview";

  const [activeTab, setActiveTab] = useState<UserTab>(resolvedTab);
  const [articles, setArticles] = useState<ArticleItem[]>(initialArticles);
  const [goals, setGoals] = useState<ZakatGoal[]>(initialGoals);
  const [myTransactions, setMyTransactions] = useState<ZakatTransaction[]>(
    initialMyTransactions
  );

  // Add Article State
  const [articleType, setArticleType] = useState<ArticleType>("news");
  const [articleTitle, setArticleTitle] = useState("");
  const [articleTag, setArticleTag] = useState("Berita Masjid");
  const [articleLocation, setArticleLocation] = useState("");
  const [articleSummary, setArticleSummary] = useState("");
  const [articleContent, setArticleContent] = useState("");
  const [articleSubmitting, setArticleSubmitting] = useState(false);
  const [articleFeedback, setArticleFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  // Give Zakat State
  const [selectedGoalId, setSelectedGoalId] = useState<string>(
    initialGoals.find((g) => g.isActive)?.id ?? initialGoals[0]?.id ?? ""
  );
  const [zakatAmount, setZakatAmount] = useState<string>("100000");
  const [zakatMethod, setZakatMethod] = useState("QRIS Masjid Al-Furqon");
  const [zakatNote, setZakatNote] = useState("");
  const [zakatSubmitting, setZakatSubmitting] = useState(false);
  const [zakatFeedback, setZakatFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  const myArticles = useMemo(
    () => articles.filter((a) => a.authorId === user.id),
    [articles, user.id]
  );

  const mySolvedComplaints = useMemo(
    () =>
      myArticles.filter(
        (a) => a.type === "laporan" && a.status === "terselesaikan"
      ).length,
    [myArticles]
  );

  const myZakatTotal = useMemo(
    () => myTransactions.reduce((sum, t) => sum + t.amount, 0),
    [myTransactions]
  );

  const totalCollectedAll = useMemo(
    () => goals.reduce((s, g) => s + g.collectedAmount, 0),
    [goals]
  );
  const totalTargetAll = useMemo(
    () => goals.reduce((s, g) => s + g.targetAmount, 0),
    [goals]
  );
  const overallZakatPct =
    totalTargetAll > 0
      ? Math.min(100, Math.round((totalCollectedAll / totalTargetAll) * 100))
      : 0;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleCreateArticle(e: React.FormEvent) {
    e.preventDefault();
    setArticleFeedback(null);
    setArticleSubmitting(true);
    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: articleType,
          title: articleTitle,
          categoryTag: articleTag,
          locationDetail:
            articleType === "laporan" ? articleLocation : undefined,
          summary: articleSummary,
          content: articleContent,
        }),
      });
      const data = (await res.json()) as {
        article?: ArticleItem;
        error?: string;
      };
      if (!res.ok || !data.article) {
        setArticleFeedback({
          ok: false,
          msg: data.error || "Gagal mempublikasikan artikel.",
        });
        return;
      }
      setArticles((prev) => [data.article!, ...prev]);
      setArticleTitle("");
      setArticleLocation("");
      setArticleSummary("");
      setArticleContent("");
      setArticleFeedback({
        ok: true,
        msg:
          articleType === "laporan"
            ? "Laporan/Keluhan terkirim! Pengurus Admin akan menindaklanjuti di menu Laporan Service."
            : "Berita berhasil dipublikasikan ke halaman Berita & Halaman Awal Dashboard Admin!",
      });
      router.refresh();
    } catch {
      setArticleFeedback({ ok: false, msg: "Terjadi kesalahan jaringan." });
    } finally {
      setArticleSubmitting(false);
    }
  }

  async function handleGiveZakat(e: React.FormEvent) {
    e.preventDefault();
    setZakatFeedback(null);
    const num = Number(zakatAmount);
    if (!selectedGoalId || Number.isNaN(num) || num < 1000) {
      setZakatFeedback({
        ok: false,
        msg: "Pilih Goal Zakat dan masukkan nominal minimal Rp 1.000.",
      });
      return;
    }

    setZakatSubmitting(true);
    try {
      const res = await fetch("/api/zakat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: selectedGoalId,
          amount: num,
          method: zakatMethod,
          note: zakatNote,
        }),
      });
      const data = (await res.json()) as {
        goal?: ZakatGoal;
        transaction?: ZakatTransaction;
        error?: string;
      };
      if (!res.ok || !data.goal || !data.transaction) {
        setZakatFeedback({
          ok: false,
          msg: data.error || "Gagal menyalurkan zakat.",
        });
        return;
      }
      setGoals((prev) =>
        prev.map((g) => (g.id === data.goal!.id ? data.goal! : g))
      );
      setMyTransactions((prev) => [data.transaction!, ...prev]);
      setZakatNote("");
      setZakatFeedback({
        ok: true,
        msg: `Alhamdulillah! Zakat sebesar ${formatRupiah(
          data.transaction.amount
        )} telah tercatat dan menambah progress Goal Zakat.`,
      });
      router.refresh();
    } catch {
      setZakatFeedback({ ok: false, msg: "Terjadi kesalahan jaringan." });
    } finally {
      setZakatSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left Sidebar Navigation (Dashboard User) */}
      <aside className="md:w-64 lg:w-72 shrink-0 bg-white/85 backdrop-blur-xl border-b md:border-b-0 md:border-r border-slate-200/80 p-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-slate-900 block leading-tight">
                Masjid Al-Furqon
              </span>
              <span className="text-[11px] font-bold text-amber-700">
                Portal User Jamaah
              </span>
            </div>
          </Link>

          {/* User Badge */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-white border border-amber-200/80 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-extrabold flex items-center justify-center shrink-0">
              {user.name
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-slate-900 truncate">
                {user.name}
              </div>
              <div className="text-[11px] text-amber-700 font-semibold truncate">
                {user.category}
              </div>
            </div>
          </div>

          {/* Menu Pilihan */}
          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "bg-[#1e3a8a] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Beranda &amp; Statistik</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("article")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "article"
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <PenSquare className="w-4 h-4" />
              <span>Tambahkan Article</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("zakat")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "zakat"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Beri Zakat</span>
            </button>
          </nav>

          {/* Public Shortcuts */}
          <div className="pt-4 border-t border-slate-200/80 space-y-1.5">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Akses Halaman Publik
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
              <span>Jadwal Sholat 7 Hari</span>
            </Link>
            <Link
              href="/agenda"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Daily Agenda</span>
            </Link>
            <Link
              href="/berita"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Newspaper className="w-4 h-4 text-slate-400" />
              <span>Berita &amp; Keluhan</span>
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Akun</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        <div key={activeTab} className="space-y-8 animate-tab-in">
        {/* ================= TAB 1: PAGE AWAL (HALO USER, STATISTIC, BERITA, AGENDA) ================= */}
        {activeTab === "overview" && (
          <>
            {/* Greeting Header */}
            <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-bold">
                  <User className="w-3.5 h-3.5" />
                  <span>Dashboard User • {user.category}</span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Halo, {user.name}!
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Assalamu&apos;alaikum warahmatullahi wabarakatuh. Pantau
                  statistik partisipasi, berita terbaru, agenda dari Admin,
                  serta progres Zakat Masjid Al-Furqon di sini.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab("article")}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm cursor-pointer"
                >
                  + Tambahkan Article
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("zakat")}
                  className="px-4 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  Beri Zakat Sekarang
                </button>
              </div>
            </section>

            {/* Statistics Grid */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Artikel &amp; Laporan Saya</span>
                  <PenSquare className="w-4 h-4 text-[#1e3a8a]" />
                </div>
                <div className="text-2xl font-extrabold text-[#00236f]">
                  {myArticles.length}
                </div>
                <p className="text-[11px] text-slate-500">
                  {mySolvedComplaints} keluhan terselesaikan
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Zakat Tersalurkan</span>
                  <HeartHandshake className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-extrabold text-emerald-700">
                  {formatRupiah(myZakatTotal)}
                </div>
                <p className="text-[11px] text-slate-500">
                  {myTransactions.length} transaksi tercatat
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Progress Goal Zakat Masjid</span>
                  <BarChart3 className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-extrabold text-amber-700">
                  {overallZakatPct}%
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-[width] duration-700 ease-out"
                    style={{ width: `${overallZakatPct}%` }}
                  />
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Agenda Masjid Aktif</span>
                  <Calendar className="w-4 h-4 text-sky-600" />
                </div>
                <div className="text-2xl font-extrabold text-slate-900">
                  {initialAgendas.length}
                </div>
                <p className="text-[11px] text-slate-500">
                  Sinkron langsung dari Admin DKM
                </p>
              </div>
            </section>

            {/* Berita & Agenda Two Columns */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Berita Terbaru */}
              <div className="lg:col-span-7 glass-panel-strong rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-amber-600" />
                    <span>Berita &amp; Laporan Terbaru</span>
                  </h2>
                  <Link
                    href="/berita"
                    className="text-xs font-bold text-[#1e3a8a] hover:underline"
                  >
                    Lihat Semua →
                  </Link>
                </div>

                <div className="space-y-3">
                  {articles.slice(0, 4).map((art) => (
                    <Link
                      key={art.id}
                      href={`/berita/${art.id}`}
                      className="block p-4 rounded-2xl bg-white/90 border border-slate-200/80 hover:border-amber-300 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            art.type === "laporan"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-sky-50 text-[#00236f]"
                          }`}
                        >
                          {art.type === "laporan"
                            ? "Laporan / Keluhan"
                            : art.categoryTag}
                        </span>
                        {art.type === "laporan" ? (
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              art.status === "terselesaikan"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {art.status === "terselesaikan"
                              ? "Terselesaikan"
                              : "Belum Terselesaikan"}
                          </span>
                        ) : (
                          <span className="text-slate-400">
                            {formatIsoToShortDate(art.createdAt)}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1.5">
                        {art.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {art.summary}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Agenda Terbaru (Created by Admin) */}
              <div className="lg:col-span-5 glass-panel-strong rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#1e3a8a]" />
                    <span>Daily Agenda dari Admin</span>
                  </h2>
                  <Link
                    href="/agenda"
                    className="text-xs font-bold text-[#1e3a8a] hover:underline"
                  >
                    Kalender →
                  </Link>
                </div>

                <div className="space-y-3">
                  {initialAgendas.slice(0, 4).map((ag) => (
                    <div
                      key={ag.id}
                      className="p-4 rounded-2xl bg-white/90 border border-slate-200/80 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-amber-700">
                          {ag.dayName}, {formatReadableDate(ag.date)}
                        </span>
                        <span className="font-mono text-slate-500">
                          {ag.timeRange}
                        </span>
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                        {ag.title}
                      </h3>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-600" />
                        <span>
                          {ag.location} • {ag.speaker}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= TAB 2: TAMBAHKAN ARTICLE (NEWS / LAPORAN) ================= */}
        {activeTab === "article" && (
          <div className="space-y-6">
            <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Kontribusi Jamaah
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Tambahkan Article atau Laporan Keluhan
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Pilih bentuk tulisanmu: <strong>News / Berita</strong> (tampil
                  di Halaman Awal Admin &amp; Berita) atau{" "}
                  <strong>Laporan / Keluhan</strong> (masuk ke menu{" "}
                  <em>Laporan Service</em> Admin untuk ditindaklanjuti
                  statusnya).
                </p>
              </div>

              <form onSubmit={handleCreateArticle} className="space-y-4">
                {/* Post Type Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Jenis Konten yang Dibuat
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setArticleType("news");
                        setArticleTag("Berita Masjid");
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        articleType === "news"
                          ? "bg-sky-50 border-[#1e3a8a] shadow-xs"
                          : "bg-white border-slate-200 hover:border-sky-300"
                      }`}
                    >
                      <div className="text-sm font-extrabold text-[#00236f]">
                        News / Berita Masjid
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Artikel informasi, liputan kajian, dan kabar kegiatan
                        masjid.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setArticleType("laporan");
                        setArticleTag("Fasilitas Ibadah");
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        articleType === "laporan"
                          ? "bg-amber-50 border-amber-500 shadow-xs"
                          : "bg-white border-slate-200 hover:border-amber-300"
                      }`}
                    >
                      <div className="text-sm font-extrabold text-amber-900">
                        Laporan / Keluhan Service
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Kendala fasilitas masjid yang memiliki status
                        terselesaikan oleh Admin.
                      </p>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Judul {articleType === "laporan" ? "Keluhan" : "Berita"}
                    </label>
                    <input
                      type="text"
                      required
                      value={articleTitle}
                      onChange={(e) => setArticleTitle(e.target.value)}
                      placeholder={
                        articleType === "laporan"
                          ? "Contoh: Kran Air Wudhu Pintu Barat Bocor"
                          : "Contoh: Persiapan Buka Puasa Sunnah Bersama"
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kategori / Tag
                    </label>
                    <input
                      type="text"
                      value={articleTag}
                      onChange={(e) => setArticleTag(e.target.value)}
                      placeholder="Contoh: Kegiatan Santri / Fasilitas"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {articleType === "laporan" && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Lokasi Detail di Area Masjid
                    </label>
                    <input
                      type="text"
                      value={articleLocation}
                      onChange={(e) => setArticleLocation(e.target.value)}
                      placeholder="Contoh: Tempat Wudhu Putra Lantai 1"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ringkasan Singkat (Opsional)
                  </label>
                  <input
                    type="text"
                    value={articleSummary}
                    onChange={(e) => setArticleSummary(e.target.value)}
                    placeholder="Satu kalimat ringkas yang tampil di kartu berita"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Penjelasan Lengkap
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={articleContent}
                    onChange={(e) => setArticleContent(e.target.value)}
                    placeholder="Tuliskan penjelasan lengkap berita atau detail laporan keluhan di sini..."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                {articleFeedback && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs font-semibold ${
                      articleFeedback.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {articleFeedback.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={articleSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white font-bold text-xs shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {articleSubmitting
                      ? "Mengirim..."
                      : articleType === "laporan"
                        ? "Kirim Laporan ke Admin"
                        : "Publikasikan Berita"}
                  </span>
                </button>
              </form>
            </section>

            {/* User's Authored History */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Riwayat Tulisan &amp; Laporan Saya ({myArticles.length})
              </h2>
              {myArticles.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Kamu belum membuat berita atau laporan.
                </p>
              ) : (
                <div className="space-y-3">
                  {myArticles.map((art) => (
                    <Link
                      key={art.id}
                      href={`/berita/${art.id}`}
                      className="block p-4 rounded-2xl bg-white/90 border border-slate-200 hover:border-amber-300 transition-all"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                              art.type === "laporan"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-sky-50 text-[#00236f]"
                            }`}
                          >
                            {art.type === "laporan"
                              ? "Laporan / Keluhan"
                              : "Berita / News"}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatIsoToShortDate(art.createdAt)}
                          </span>
                        </div>
                        {art.type === "laporan" && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              art.status === "terselesaikan"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {art.status === "terselesaikan" ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            {art.status === "terselesaikan"
                              ? "Terselesaikan"
                              : "Belum Terselesaikan"}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1.5">
                        {art.title}
                      </h3>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================= TAB 3: BERI ZAKAT ================= */}
        {activeTab === "zakat" && (
          <div className="space-y-6">
            {/* Active Goal Zakat Cards from Admin */}
            <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Target Program ZISWAF Masjid Al-Furqon
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Beri Zakat &amp; Pantau Goal Zakat
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Pilih Goal Zakat yang ditetapkan Admin dan salurkan zakatmu.
                  Setiap pemberian langsung tercatat dan menambah progress Goal
                  Zakat.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {goals.map((goal) => {
                  const pct = Math.min(
                    100,
                    Math.round((goal.collectedAmount / goal.targetAmount) * 100)
                  );
                  const isSelected = selectedGoalId === goal.id;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => setSelectedGoalId(goal.id)}
                      className={`p-5 rounded-2xl border text-left noor-card-interactive cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-br from-emerald-50 to-white border-emerald-500 shadow-md"
                          : "bg-white/90 border-slate-200 hover:border-amber-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {goal.title}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {goal.description}
                      </p>
                      <div className="mt-4 space-y-1.5">
                        <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-[width] duration-700 ease-out"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-emerald-700">
                            Terkumpul: {formatRupiah(goal.collectedAmount)}
                          </span>
                          <span className="text-slate-500">
                            Goal: {formatRupiah(goal.targetAmount)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Zakat Form */}
              <form
                onSubmit={handleGiveZakat}
                className="pt-6 border-t border-slate-200/80 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Program Goal Zakat Tujuan
                    </label>
                    <select
                      value={selectedGoalId}
                      onChange={(e) => setSelectedGoalId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                    >
                      {goals.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Metode Penyaluran
                    </label>
                    <select
                      value={zakatMethod}
                      onChange={(e) => setZakatMethod(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                    >
                      <option>QRIS Masjid Al-Furqon</option>
                      <option>Transfer BSI ZISWAF</option>
                      <option>Transfer Bank Syariah</option>
                      <option>Tunai Sekretariat DKM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Nominal Zakat (Rupiah)
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {ZAKAT_PRESETS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setZakatAmount(String(amt))}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          Number(zakatAmount) === amt
                            ? "bg-amber-500 text-slate-950 border-amber-500"
                            : "bg-white text-slate-700 border-slate-200 hover:border-amber-300"
                        }`}
                      >
                        {formatRupiah(amt)}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    required
                    value={zakatAmount}
                    onChange={(e) => setZakatAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Doa atau Catatan Niat Zakat (Opsional)
                  </label>
                  <input
                    type="text"
                    value={zakatNote}
                    onChange={(e) => setZakatNote(e.target.value)}
                    placeholder="Contoh: Niat Zakat Mal untuk keberkahan keluarga"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {zakatFeedback && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs font-semibold ${
                      zakatFeedback.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700"
                    }`}
                  >
                    {zakatFeedback.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={zakatSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md cursor-pointer disabled:opacity-50"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>
                    {zakatSubmitting
                      ? "Memproses..."
                      : "Kirim & Catat Zakat Sekarang"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </section>

            {/* User's Zakat History */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Riwayat Penyaluran Zakat Saya ({myTransactions.length})
              </h2>
              {myTransactions.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada catatan penyaluran zakat dari akun ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {myTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-4 rounded-2xl bg-white/90 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {tx.goalTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {formatIsoToShortDate(tx.createdAt)} • {tx.method}
                          {tx.note ? ` • "${tx.note}"` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-extrabold text-emerald-700">
                          {formatRupiah(tx.amount)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Terverifikasi
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
        </div>
      </main>
    </div>
  );
}
