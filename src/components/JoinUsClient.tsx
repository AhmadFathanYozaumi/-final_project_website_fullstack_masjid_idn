"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import type { PrayerDaySchedule, SessionUser } from "@/lib/types";
import Navbar from "./Navbar";
import Footer from "./Footer";

interface JoinUsClientProps {
  sessionUser: SessionUser | null;
  todaySchedule: PrayerDaySchedule | null;
}

export default function JoinUsClient({
  sessionUser,
  todaySchedule,
}: JoinUsClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");

  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register State
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [regCategory, setRegCategory] = useState("Santri IDN Boarding School");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as {
        user?: SessionUser;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setLoginError(data.error || "Email atau kata sandi salah.");
        return;
      }
      router.push(
        data.user.role === "admin" ? "/dashboard/admin" : "/dashboard/user"
      );
      router.refresh();
    } catch {
      setLoginError("Terjadi kesalahan jaringan.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegError("");
    setRegLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          whatsapp: regWhatsapp,
          category: regCategory,
          password: regPassword,
        }),
      });
      const data = (await res.json()) as {
        user?: SessionUser;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setRegError(data.error || "Gagal membuat akun baru.");
        return;
      }
      router.push("/dashboard/user");
      router.refresh();
    } catch {
      setRegError("Terjadi kesalahan jaringan.");
    } finally {
      setRegLoading(false);
    }
  }

  function fillDemo(role: "user" | "admin") {
    setMode("login");
    setLoginError("");
    if (role === "admin") {
      setLoginEmail("admin@masjid-idn.sch.id");
      setLoginPassword("admin123");
    } else {
      setLoginEmail("azzam@idn.sch.id");
      setLoginPassword("user123");
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar sessionUser={sessionUser} todaySchedule={todaySchedule} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-28 pb-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-hero-item">
          {/* Left Panel: Info & Quick Demo Switcher */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel-strong rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Join Us • Masjid Al-Furqon &amp; IDN</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                Masuk atau Daftar Akun Jamaah
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Satu gerbang akses untuk dua peran berbeda:{" "}
                <strong className="text-[#00236f]">Dashboard User</strong>{" "}
                (statistik, berita, agenda, tulis artikel/keluhan, beri zakat)
                dan{" "}
                <strong className="text-amber-700">Dashboard Admin</strong>{" "}
                (laporan service keluhan, buat agenda, maintenance zakat, dan
                pengaturan jadwal sholat 7 hari).
              </p>

              {/* Quick Demo Credentials */}
              <div className="pt-4 border-t border-slate-200/80 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  <span>Akun Demo Uji Coba (1-Klik Isi Form)</span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fillDemo("user")}
                    className="p-3.5 rounded-2xl bg-white/90 hover:bg-amber-50/70 border border-slate-200 hover:border-amber-400 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-amber-600" />
                        Demo User (Santri/Jamaah)
                      </span>
                      <span className="text-[10px] font-bold text-amber-700 group-hover:underline">
                        Isi Otomatis →
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 font-mono">
                      azzam@idn.sch.id • user123
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => fillDemo("admin")}
                    className="p-3.5 rounded-2xl bg-white/90 hover:bg-sky-50/70 border border-slate-200 hover:border-[#1e3a8a] text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#00236f] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#1e3a8a]" />
                        Demo Admin (Pengurus DKM)
                      </span>
                      <span className="text-[10px] font-bold text-[#1e3a8a] group-hover:underline">
                        Isi Otomatis →
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 font-mono">
                      admin@masjid-idn.sch.id • admin123
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Auth Card */}
          <div className="lg:col-span-7 glass-panel-strong rounded-3xl overflow-hidden">
            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200/80 bg-white/60">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`py-4 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer border-b-2 ${
                  mode === "login"
                    ? "border-[#1e3a8a] text-[#00236f] bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Masuk (User / Admin)</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`py-4 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer border-b-2 ${
                  mode === "register"
                    ? "border-amber-500 text-amber-800 bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Daftar Akun User Baru</span>
              </button>
            </div>

            <div className="p-6 sm:p-10">
              {mode === "login" ? (
                <form key="login-form" onSubmit={handleLogin} className="space-y-5 animate-tab-in">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Selamat Datang Kembali
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Masukkan email dan kata sandi akun User atau Admin kamu.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Alamat Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="nama@idn.sch.id"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  {loginError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3.5 rounded-xl bg-[#1e3a8a] hover:bg-[#00236f] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>
                      {loginLoading ? "Memverifikasi..." : "Masuk ke Dashboard"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-center text-xs text-slate-500">
                    Belum punya akun jamaah?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("register")}
                      className="font-bold text-amber-700 hover:underline cursor-pointer"
                    >
                      Daftar Akun User sekarang
                    </button>
                  </p>
                </form>
              ) : (
                <form key="register-form" onSubmit={handleRegister} className="space-y-4 animate-tab-in">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Buat Akun Komunitas User
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Setelah mendaftar, kamu langsung masuk ke Dashboard User
                      untuk menulis berita/keluhan dan menyalurkan zakat.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nama Lengkap
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Nama lengkap"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nomor WhatsApp
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          value={regWhatsapp}
                          onChange={(e) => setRegWhatsapp(e.target.value)}
                          placeholder="0812-xxxx-xxxx"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Alamat Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="email@contoh.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Kategori Keanggotaan
                      </label>
                      <select
                        value={regCategory}
                        onChange={(e) => setRegCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                      >
                        <option>Santri IDN Boarding School</option>
                        <option>Wali Santri IDN</option>
                        <option>Jamaah Kajian &amp; Majelis</option>
                        <option>Relawan Developer &amp; Sains</option>
                        <option>Donatur ZISWAF</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Kata Sandi (min. 6 karakter)
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Minimal 6 karakter"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>
                  </div>

                  {regError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                      {regError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={regLoading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>
                      {regLoading
                        ? "Mendaftarkan Akun..."
                        : "Buat Akun & Masuk Dashboard"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-center text-xs text-slate-500">
                    Sudah punya akun?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className="font-bold text-[#1e3a8a] hover:underline cursor-pointer"
                    >
                      Masuk di sini
                    </button>
                  </p>
                </form>
              )}

              <div className="mt-6 pt-5 border-t border-slate-200/80 text-center">
                <Link
                  href="/"
                  className="text-xs font-semibold text-slate-500 hover:text-[#1e3a8a]"
                >
                  ← Kembali ke Beranda Utama
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
