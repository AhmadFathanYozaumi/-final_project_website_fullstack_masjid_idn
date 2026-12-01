"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import type { PrayerDaySchedule, SessionUser } from "@/lib/types";
import PrayerPopupModal from "./PrayerPopupModal";

interface NavbarProps {
  sessionUser: SessionUser | null;
  todaySchedule?: PrayerDaySchedule | null;
}

export default function Navbar({
  sessionUser,
  todaySchedule = null,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prayerModalOpen, setPrayerModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const navItems = [
    { href: "/", label: "Beranda", icon: Home },
    {
      href: "/waktu-sholat",
      label: "Waktu Sholat",
      icon: Clock,
      hasLiveDot: true,
    },
    { href: "/agenda", label: "Agenda", icon: Calendar },
    { href: "/berita", label: "Berita & Laporan", icon: Newspaper },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
          scrolled
            ? "bg-white/90 backdrop-blur-lg border-slate-200/90 shadow-[0_8px_28px_-6px_rgba(15,23,42,0.08)]"
            : "bg-white/75 backdrop-blur-md border-slate-200/70"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-white shadow-md shadow-amber-500/20 transition-transform group-hover:scale-105">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L9 6h6l-3-4z" />
                <path d="M5 10c0-3 3.5-4.5 7-6 3.5 1.5 7 3 7 6v11H5V10z" />
                <path d="M10 21v-5a2 2 0 0 1 4 0v5" />
                <path d="M2 21h20" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-tight">
                Masjid Al-Furqon &amp; IDN
              </span>
              <span className="text-[11px] text-amber-700 font-semibold tracking-wide">
                Pusat Ibadah &amp; Pendidikan
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-[13px] xl:text-[14px] font-medium text-slate-700">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-amber-50 text-amber-800 font-bold border border-amber-300/70 shadow-xs"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-amber-600" : "text-slate-500"
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.hasLiveDot && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {todaySchedule && (
              <button
                type="button"
                onClick={() => setPrayerModalOpen(true)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/90 hover:bg-slate-50 border border-slate-200/90 text-xs font-semibold text-[#1e3a8a] shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                title="Buka Pop Up Waktu Sholat Hari Ini"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Pop Up Sholat</span>
              </button>
            )}

            {sessionUser ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href={
                    sessionUser.role === "admin"
                      ? "/dashboard/admin"
                      : "/dashboard/user"
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all ${
                    sessionUser.role === "admin"
                      ? "bg-[#1e3a8a] hover:bg-[#00236f] text-white"
                      : "bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950"
                  }`}
                >
                  {sessionUser.role === "admin" ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <LayoutDashboard className="w-4 h-4" />
                  )}
                  <span>
                    {sessionUser.role === "admin"
                      ? "Dashboard Admin"
                      : "Dashboard User"}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar"
                  className="p-2.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-slate-600 hover:text-rose-700 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/gabung"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs sm:text-sm font-bold shadow-md shadow-amber-500/20 transition-all hover:-translate-y-0.5"
              >
                <UserPlus className="w-4 h-4" />
                <span>Gabung</span>
              </Link>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-lg px-4 py-4 space-y-2 animate-tab-in">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive
                      ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {todaySchedule && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setPrayerModalOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#1e3a8a] bg-sky-50 border border-sky-200 cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                <span>Buka Pop Up Waktu Sholat</span>
              </button>
            )}
            {sessionUser ? (
              <div className="pt-2 flex items-center gap-2">
                <Link
                  href={
                    sessionUser.role === "admin"
                      ? "/dashboard/admin"
                      : "/dashboard/user"
                  }
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#1e3a8a] text-white text-sm font-bold"
                >
                  {sessionUser.role === "admin"
                    ? "Dashboard Admin"
                    : "Dashboard User"}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold border border-rose-200 cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <Link
                href="/gabung"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-bold"
              >
                Join Us — Login / Daftar
              </Link>
            )}
          </div>
        )}
      </header>

      <PrayerPopupModal
        isOpen={prayerModalOpen}
        onClose={() => setPrayerModalOpen(false)}
        todaySchedule={todaySchedule}
      />
    </>
  );
}
