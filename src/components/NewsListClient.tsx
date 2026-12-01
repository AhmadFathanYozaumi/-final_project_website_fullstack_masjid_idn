"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Newspaper,
  PenSquare,
  Search,
} from "lucide-react";
import type {
  ArticleItem,
  PrayerDaySchedule,
  SessionUser,
} from "@/lib/types";
import { formatIsoToShortDate } from "@/lib/date-utils";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ScrollEnhancements } from "./MotionPrimitives";

interface NewsListClientProps {
  sessionUser: SessionUser | null;
  todaySchedule: PrayerDaySchedule | null;
  articles: ArticleItem[];
}

export default function NewsListClient({
  sessionUser,
  todaySchedule,
  articles,
}: NewsListClientProps) {
  const [typeFilter, setTypeFilter] = useState<"all" | "news" | "laporan">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "belum_terselesaikan" | "terselesaikan"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (typeFilter !== "all" && a.type !== typeFilter) return false;
      if (
        typeFilter === "laporan" &&
        statusFilter !== "all" &&
        a.status !== statusFilter
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${a.title} ${a.summary} ${a.authorName} ${a.categoryTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, typeFilter, statusFilter, searchQuery]);

  const counts = useMemo(() => {
    const news = articles.filter((a) => a.type === "news").length;
    const laporan = articles.filter((a) => a.type === "laporan").length;
    const solved = articles.filter(
      (a) => a.type === "laporan" && a.status === "terselesaikan"
    ).length;
    return { all: articles.length, news, laporan, solved };
  }, [articles]);

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollEnhancements />
      <Navbar sessionUser={sessionUser} todaySchedule={todaySchedule} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-28 pb-10 space-y-8">
        {/* Page Header */}
        <section className="glass-panel-strong rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 animate-hero-item">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold uppercase tracking-wider">
              <Newspaper className="w-3.5 h-3.5" />
              <span>Section 4 • Berita &amp; Laporan Jamaah</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Artikel Berita &amp; Keluhan Layanan
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Seluruh berita dan laporan keluhan yang dibuat oleh User. Klik
              kartu untuk membaca penjelasan lengkap, berdiskusi lewat komentar,
              serta memantau status penyelesaian keluhan oleh Admin.
            </p>
          </div>

          <Link
            href={
              sessionUser
                ? sessionUser.role === "admin"
                  ? "/dashboard/admin"
                  : "/dashboard/user?tab=article"
                : "/gabung"
            }
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shrink-0"
          >
            <PenSquare className="w-4 h-4" />
            <span>
              {sessionUser
                ? "Tulis Berita / Laporan"
                : "Login untuk Menulis Artikel"}
            </span>
          </Link>
        </section>

        {/* Filter & Search Bar */}
        <section className="glass-panel rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTypeFilter("all");
                setStatusFilter("all");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                typeFilter === "all"
                  ? "bg-[#1e3a8a] text-white border-[#1e3a8a]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-amber-300"
              }`}
            >
              Semua ({counts.all})
            </button>
            <button
              type="button"
              onClick={() => {
                setTypeFilter("news");
                setStatusFilter("all");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                typeFilter === "news"
                  ? "bg-[#1e3a8a] text-white border-[#1e3a8a]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-amber-300"
              }`}
            >
              Berita / News ({counts.news})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter("laporan")}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                typeFilter === "laporan"
                  ? "bg-amber-500 text-slate-950 border-amber-500"
                  : "bg-white text-slate-600 border-slate-200 hover:border-amber-300"
              }`}
            >
              Laporan / Keluhan ({counts.laporan})
            </button>

            {typeFilter === "laporan" && (
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as
                      | "all"
                      | "belum_terselesaikan"
                      | "terselesaikan"
                  )
                }
                aria-label="Filter Status Keluhan"
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="belum_terselesaikan">
                  Belum Terselesaikan
                </option>
                <option value="terselesaikan">Terselesaikan</option>
              </select>
            )}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, penulis, topik..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>
        </section>

        {/* Grid of Articles */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">
              Belum ada berita atau laporan yang sesuai pencarian.
            </p>
            <p className="text-xs text-slate-500">
              Ubah kata kunci atau pilih kategori lain di atas.
            </p>
          </div>
        ) : (
          <div
            key={`${typeFilter}-${statusFilter}`}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-tab-in"
          >
            {filtered.map((art) => (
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
                  <div className="absolute top-3 left-3">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold shadow-xs ${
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
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                          art.status === "terselesaikan"
                            ? "bg-emerald-500 text-white"
                            : "bg-rose-500 text-white"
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
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      {formatIsoToShortDate(art.createdAt)} • Oleh{" "}
                      <strong className="text-slate-700">
                        {art.authorName}
                      </strong>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 group-hover:text-[#1e3a8a] transition-colors mt-1 leading-snug">
                      {art.title}
                    </h2>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                      {art.summary}
                    </p>
                    {art.locationDetail && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{art.locationDetail}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <MessageSquare className="w-3.5 h-3.5 text-sky-600" />
                      {art.comments.length} Komentar
                    </span>
                    <span className="text-amber-700 font-bold group-hover:underline">
                      Buka Detail &amp; Komentar →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
