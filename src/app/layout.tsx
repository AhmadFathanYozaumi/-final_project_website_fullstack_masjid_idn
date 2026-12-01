import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Masjid Al-Furqon & IDN Boarding School — Noor Luminous Sanctuary",
  description:
    "Portal resmi Masjid Al-Furqon & IDN Boarding School: Jadwal Sholat 7 Hari, Agenda Harian Masjid, Berita & Laporan Jamaah, serta Layanan Zakat Terpadu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="noor-sanctuary-canvas min-h-screen text-[#131b2e] antialiased font-sans selection:bg-amber-300 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
