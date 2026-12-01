"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import type {
  ArticleItem,
  ComplaintStatus,
  PrayerDaySchedule,
  SessionUser,
} from "@/lib/types";
import { formatIsoToShortDate } from "@/lib/date-utils";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ScrollEnhancements } from "./MotionPrimitives";

interface ArticleDetailClientProps {
  sessionUser: SessionUser | null;
  todaySchedule: PrayerDaySchedule | null;
  initialArticle: ArticleItem;
}

export default function ArticleDetailClient({
  sessionUser,
  todaySchedule,
  initialArticle,
}: ArticleDetailClientProps) {
  const router = useRouter();
  const [article, setArticle] = useState<ArticleItem>(initialArticle);
  const [guestName, setGuestName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [adminNoteInput, setAdminNoteInput] = useState(
    initialArticle.adminNote || ""
  );
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState("");

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) {
      setCommentError("Tuliskan komentar terlebih dahulu.");
      return;
    }
    setCommentError("");
    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/articles/${article.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: sessionUser ? sessionUser.name : guestName,
          content: commentText,
        }),
      });
      const data = (await res.json()) as {
        article?: ArticleItem;
        error?: string;
      };
      if (!res.ok || !data.article) {
        setCommentError(data.error || "Gagal mengirim komentar.");
        return;
      }
      setArticle(data.article);
      setCommentText("");
      router.refresh();
    } catch {
      setCommentError("Terjadi kesalahan jaringan.");
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handleAdminStatusChange(nextStatus: ComplaintStatus) {
    setUpdatingStatus(true);
    setStatusFeedback("");
    try {
      const res = await fetch(`/api/articles/${article.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          adminNote: adminNoteInput,
        }),
      });
      const data = (await res.json()) as {
        article?: ArticleItem;
        error?: string;
      };
      if (res.ok && data.article) {
        setArticle(data.article);
        setStatusFeedback(
          `Status berhasil diperbarui menjadi "${
            nextStatus === "terselesaikan"
              ? "Terselesaikan"
              : "Belum Terselesaikan"
          }".`
        );
        router.refresh();
      } else {
        setStatusFeedback(data.error || "Gagal memperbarui status.");
      }
    } catch {
      setStatusFeedback("Terjadi kesalahan jaringan.");
    } finally {
      setUpdatingStatus(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollEnhancements />
      <Navbar sessionUser={sessionUser} todaySchedule={todaySchedule} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 pt-28 pb-12 space-y-6 animate-hero-item">
        <Link
          href="/berita"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#1e3a8a] hover:text-amber-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Berita &amp; Laporan</span>
        </Link>

        {/* Main Article Card */}
        <article className="glass-panel-strong rounded-3xl overflow-hidden">
          {article.imageUrl && (
            <div className="h-64 sm:h-80 w-full relative overflow-hidden">
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-bold shadow-sm ${
                    article.type === "laporan"
                      ? "bg-amber-500 text-slate-950"
                      : "bg-white text-[#00236f]"
                  }`}
                >
                  {article.type === "laporan"
                    ? `Laporan / Keluhan • ${article.categoryTag}`
                    : `Berita • ${article.categoryTag}`}
                </span>

                {article.type === "laporan" && (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                      article.status === "terselesaikan"
                        ? "bg-emerald-500 text-white"
                        : "bg-rose-500 text-white"
                    }`}
                  >
                    {article.status === "terselesaikan" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5" />
                    )}
                    {article.status === "terselesaikan"
                      ? "Status: Terselesaikan"
                      : "Status: Belum Terselesaikan"}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span>Dipublikasikan {formatIsoToShortDate(article.createdAt)}</span>
                <span>•</span>
                <span className="font-semibold text-slate-800">
                  Penulis: {article.authorName}
                </span>
                {article.locationDetail && (
                  <>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                      <MapPin className="w-3.5 h-3.5" />
                      {article.locationDetail}
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {article.title}
              </h1>
            </div>

            {/* Complaint Status Banner */}
            {article.type === "laporan" && (
              <div
                className={`p-4 rounded-2xl border ${
                  article.status === "terselesaikan"
                    ? "bg-emerald-50/90 border-emerald-200 text-emerald-900"
                    : "bg-amber-50/90 border-amber-300 text-amber-950"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
                  {article.status === "terselesaikan" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                  )}
                  <span>
                    Status Penanganan Keluhan:{" "}
                    {article.status === "terselesaikan"
                      ? "Terselesaikan"
                      : "Belum Terselesaikan (Menunggu Tindak Lanjut Admin)"}
                  </span>
                </div>
                {article.adminNote && (
                  <p className="text-xs mt-1.5 leading-relaxed">
                    <strong>Catatan Admin:</strong> {article.adminNote}
                  </p>
                )}
              </div>
            )}

            {/* Full Explanation Content */}
            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {article.content}
            </div>

            {/* Admin Quick Status Control (only visible to Admin) */}
            {sessionUser?.role === "admin" && article.type === "laporan" && (
              <div className="p-5 rounded-2xl bg-sky-50/90 border border-sky-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#00236f] uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Kontrol Admin — Ubah Status Keluhan</span>
                </div>
                <input
                  type="text"
                  value={adminNoteInput}
                  onChange={(e) => setAdminNoteInput(e.target.value)}
                  placeholder="Catatan tindak lanjut Admin (opsional)..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleAdminStatusChange("terselesaikan")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    Tandai Terselesaikan
                  </button>
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() =>
                      handleAdminStatusChange("belum_terselesaikan")
                    }
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    Tandai Belum Terselesaikan
                  </button>
                  {statusFeedback && (
                    <span className="text-xs font-semibold text-emerald-700">
                      {statusFeedback}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Comments Section */}
        <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-600" />
              <span>Komentar &amp; Diskusi ({article.comments.length})</span>
            </h2>
          </div>

          {/* Comment Form */}
          <form onSubmit={handleCommentSubmit} className="space-y-3">
            {!sessionUser && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Kamu
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Masukkan nama (atau login agar terverifikasi)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-sky-500"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {sessionUser
                  ? `Berkomentar sebagai ${sessionUser.name}`
                  : "Tulis Komentar"}
              </label>
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Sampaikan tanggapan, masukan, atau doa kebaikan..."
                className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-sky-500"
              />
            </div>
            {commentError && (
              <p className="text-xs font-semibold text-rose-600">
                {commentError}
              </p>
            )}
            <div className="flex items-center justify-between gap-3">
              {!sessionUser && (
                <Link
                  href="/gabung"
                  className="text-xs font-semibold text-[#1e3a8a] hover:underline"
                >
                  Login untuk akun terverifikasi →
                </Link>
              )}
              <button
                type="submit"
                disabled={submittingComment}
                className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submittingComment ? "Mengirim..." : "Kirim Komentar"}
                </span>
              </button>
            </div>
          </form>

          {/* Comment List */}
          {article.comments.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50/80 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              Belum ada komentar. Jadilah yang pertama memberikan tanggapan.
            </div>
          ) : (
            <div className="space-y-3">
              {article.comments.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-white/90 border border-slate-200/80 space-y-1.5 animate-tab-in"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-900">
                        {c.authorName}
                      </span>
                      {c.authorRole === "admin" && (
                        <span className="px-2 py-0.5 rounded-full bg-[#1e3a8a] text-white text-[10px] font-bold">
                          Admin DKM
                        </span>
                      )}
                      {c.authorRole === "user" && (
                        <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[10px] font-semibold">
                          User Terdaftar
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatIsoToShortDate(c.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-9">
                    {c.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
