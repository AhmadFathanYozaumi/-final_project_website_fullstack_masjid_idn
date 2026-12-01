import Link from "next/link";
import { Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/80 backdrop-blur-md mt-16">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white font-bold shadow-sm">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 10c0-3 3.5-4.5 7-6 3.5 1.5 7 3 7 6v11H5V10z" />
                  <path d="M10 21v-5a2 2 0 0 1 4 0v5" />
                </svg>
              </div>
              <span className="font-bold text-base text-slate-900">
                Masjid Al-Furqon &amp; IDN
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Integrasi ruang ibadah masjid yang menentramkan, pondok pesantren
              modern IDN Boarding School, serta pemanfaatan teknologi untuk
              kemaslahatan umat.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Navigasi Cepat
            </div>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link
                  href="/"
                  className="hover:text-amber-600 transition-colors"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/waktu-sholat"
                  className="hover:text-amber-600 transition-colors"
                >
                  Waktu Sholat 7 Hari
                </Link>
              </li>
              <li>
                <Link
                  href="/agenda"
                  className="hover:text-amber-600 transition-colors"
                >
                  Daily Agenda Masjid
                </Link>
              </li>
              <li>
                <Link
                  href="/berita"
                  className="hover:text-amber-600 transition-colors"
                >
                  Berita &amp; Laporan Keluhan
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Pendidikan &amp; Layanan
            </div>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link
                  href="/#tentang"
                  className="hover:text-amber-600 transition-colors"
                >
                  Tentang Masjid &amp; IDN
                </Link>
              </li>
              <li>
                <Link
                  href="/gabung"
                  className="hover:text-amber-600 transition-colors"
                >
                  Join Us (Login &amp; Daftar)
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/user"
                  className="hover:text-amber-600 transition-colors"
                >
                  Dashboard Jamaah &amp; Zakat
                </Link>
              </li>
              <li>
                <Link
                  href="/#developer"
                  className="hover:text-amber-600 transition-colors"
                >
                  About Developer
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Sekretariat DKM
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Kompleks Masjid Al-Furqon &amp; IDN Boarding School, Jonggol —
              DKI Jakarta &amp; Sekitarnya
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
              <Mail className="w-4 h-4 text-amber-600 shrink-0" />
              <span>salam@masjid-alfurqon-idn.sch.id</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>
            © 2026 Masjid Al-Furqon &amp; IDN Boarding School (X RPL B). Hak
            Cipta Dilindungi.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/gabung"
              className="hover:text-amber-700 font-medium transition-colors"
            >
              Join Us
            </Link>
            <Link
              href="/waktu-sholat"
              className="hover:text-amber-700 font-medium transition-colors"
            >
              Jadwal Sholat Fardhu
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
