# Blueprint Website Masjid & Catatan Handoff AI

> **Tujuan Dokumen Ini:** Menyimpan seluruh pemahaman kebutuhan dari PDF blueprint, status progres terbaru, serta pedoman cara berpikir & prioritas desain agar AI di sesi atau akun berikutnya dapat langsung memahami konteks proyek secara utuh tanpa kehilangan arah.

---

## 1. Status & Progres Terkini (Progress Log)

- **Tanggal Update Terakhir:** 29 November 2026
- **Fase Proyek:** **Implementasi Penuh Selesai & Terverifikasi (Full-Stack Next.js App + Noor Luminous Sanctuary Design)**
- **Apa yang Sudah Dikerjakan:**
  1. **Sistem Desain & Aset Visual:**
     - Mengadopsi penuh gaya **Noor Luminous Sanctuary** (`stitch_minimalist_modern_web_design/screen.png` & `DESIGN.md`): palet cobalt indigo (`#00236f` / `#1e3a8a`), sunlight amber gold (`#d97706` / `#f59e0b`), sky cyan (`#0284c7`), glassmorphic frosted cards, serta tipografi lokal offline `Plus Jakarta Sans` & `Amiri`.
     - Menambahkan **background pattern geometris Islami** (`public/patterns/islamic-luminous-pattern.svg`) + ambient dawn radial glows (`noor-sanctuary-canvas` di `src/app/globals.css`) yang membentang dari tengah sampai akhir halaman dan diterapkan konsisten di seluruh halaman publik maupun dashboard.
     - Menghasilkan dan menyimpan foto lokal di `public/images/` (`hero-mosque.jpg`, `idn-maktabah.jpg`, `idn-coding-lab.jpg`, `idn-mentoring.jpg`, `agenda-kajian.jpg`, `news-ecomasjid.jpg`).
  2. **Backend API & Persistensi Data (`src/lib/` & `src/app/api/`):**
     - Persistensi database JSON atomik (`data/masjid-db.json` otomatis terbuat saat boot pertama) dengan seed akun demo User & Admin, agenda, berita, laporan keluhan, goal & transaksi zakat.
     - Autentikasi session cookie HMAC-SHA256 + password hash `scrypt` (`src/lib/auth.ts`) dengan pemisahan role **User** dan **Admin**.
     - Integrasi **API Waktu Sholat 7 Hari** (`src/lib/prayer-service.ts`: MyQuran Kemenag -> Aladhan fallback -> fallback lokal IDN) yang digabung dengan override Admin dari database.
  3. **Halaman Publik Lengkap:**
     - **Page 1 (`/`)**: Landing Page dengan **Pop Up Waktu Sholat** interaktif, Tentang Masjid & IDN (Bento 4 foto), Daily Agenda (pilih Tanggal & Hari), Laporan Artikel, About Developer, dan Footer.
     - **Page 2 (`/waktu-sholat`)**: Jadwal sholat 7 hari ke depan (Adzan, Iqomah, Imam, Lokasi) dengan filter tanggal, hari, dan waktu sholat.
     - **Page 3 (`/agenda`)**: Filter **Hari, Tanggal, Bulan, Tahun** + mini kalender interaktif + kategori kegiatan.
     - **Page 4 (`/berita` & `/berita/[id]`)**: Daftar berita & keluhan, detail penjelasan lengkap, fitur komentar, dan status penyelesaian keluhan oleh Admin.
  4. **Join Us & Role-Based Dashboards:**
     - **Halaman Join Us (`/gabung`)**: Daftar akun User baru & Login User/Admin (lengkap dengan tombol isi otomatis akun demo).
     - **Dashboard User (`/dashboard/user`)**: Sapaan `Halo, [User]`, statistik pribadi & progress goal zakat, berita & agenda dari Admin, menu **Tambahkan Article** (`News` vs `Laporan/Keluhan`), dan menu **Beri Zakat**.
     - **Dashboard Admin (`/dashboard/admin`)**: Sapaan `Hi, [Admin]` yang khusus menampilkan artikel `News` di halaman awal, menu kiri **Laporan Service** (khusus `Laporan/Keluhan` + ubah status), **Create Agenda** (pilih tanggal/bulan/tahun/hari & waktu), **Maintenance Zakat** (lihat total, daftar pengirim, tambah/ubah Goal Zakat, serta tambah progress dari user), dan **Jadwal Sholat Setting** (edit manual 7 hari ke depan).
- **Catatan Menjalankan Lokal:**
  - `npm run dev` (atau `npm run build && npm run start`) — memakai flag `--webpack` pada Next.js 16 agar berjalan stabil baik online maupun offline.
  - Akun demo: User (`azzam@idn.sch.id` / `user123`) dan Admin (`admin@masjid-idn.sch.id` / `admin123`).

---

## 2. Pedoman Cara Berpikir AI (Untuk Sesi / Akun Berikutnya)

Ketika user memberikan *design references*, *fix design*, prompt lanjutan, atau revisi fitur, ikuti kerangka berpikir berikut:

### A. Hierarki Prioritas Desain
1. **Prioritas Utama — Ikuti Fix Design dari User/Platform Lain:**
   - Jika user mengirim referensi desain dan *fix design* yang sudah dibuat oleh platform/AI lain, **jadikan desain tersebut sebagai acuan utama** (layout, struktur visual, warna, tipografi, gaya komponen, dan nuansa).
   - Jangan mengganti konsep visual seenaknya hanya karena preferensi pribadi AI.
2. **Pertimbangan Peningkatan (Enhancement yang Terukur):**
   - Kamu boleh mempertimbangkan atau menambahkan peningkatan (misalnya responsivitas mobile/tablet, kontras aksesibilitas, konsistensi spacing, state *loading/empty/error*, validasi form, atau alur interaksi yang lebih halus) **selama tidak merusak atau menyimpang dari identitas *fix design***.
   - Jika ada ide perubahan visual yang cukup signifikan, sampaikan sebagai saran/opsi yang mempertimbangkan *fix design*, bukan langsung menimpa desain user secara diam-diam.
3. **Skenario Worst Case (User Meminta AI yang Mendesain):**
   - Jika platform desain lain tidak jadi dipakai dan user meminta kamu merancang desainnya sekaligus membangun websitenya, rancang desain yang modern, bersih, ramah pengguna, mudah diakses, dan mencerminkan nuansa masjid sekolah (IDN Boarding School) sebelum atau sambil membangun implementasinya.

### B. Cara Menangani Prompt & Revisi User
1. **Berpikir Sistemik (Cek Keterkaitan Lintas Role):**
   - Website ini bukan sekadar landing page statis, melainkan aplikasi multi-role (**Publik**, **User**, **Admin**) yang datanya saling terhubung.
   - Setiap kali user meminta perubahan pada satu fitur (contoh: *Zakat*, *Artikel/Laporan*, *Agenda*, *Jadwal Sholat*), selalu telusuri dampaknya pada tiga tempat: **Halaman Publik**, **Dashboard User**, dan **Dashboard Admin**.
2. **Prioritaskan Kejelasan Requirement Sebelum Eksekusi Besar:**
   - Jangan menebak hal krusial yang belum disepakati (seperti tech stack, apakah memakai database real atau lokal/mock, mekanisme pembayaran zakat, atau aturan akun admin). Ajukan pertanyaan singkat yang terarah saat mulai masuk ke tahap coding.
3. **Jaga Konsistensi Hak Akses (Role-Based Access Control):**
   - Pastikan fitur khusus Admin (mengubah status keluhan, membuat agenda, mengatur goal zakat, dan override jadwal sholat 7 hari ke depan) terpisah tegas dari hak akses User biasa.
4. **Update Dokumen Ini Setelah Progres Nyata:**
   - Setiap selesai mengerjakan tahap penting atau menerima keputusan baru dari user (misal pilihan stack, design fix, fitur selesai), perbarui bagian **Status & Progres Terkini** di file ini agar riwayat proyek tetap sinkron jika sewaktu-waktu user berpindah akun/sesi lagi.
5. **Catatan Teknis Saat Scaffolding Project:**
   - Folder `docs/` sudah ada di workspace. Saat menginisialisasi framework (misalnya `create-next-app` atau `vite`) yang terkadang menolak direktori non-kosong, jangan hapus file ini—inisialisasi di folder sementara atau sesuaikan tanpa menghilangkan `docs/BLUEPRINT_DAN_HANDOFF.md`.

---

## 3. Pemahaman Lengkap Blueprint Website Masjid (Dari PDF)

Website ini adalah **Website Masjid (terkait IDN / IDN Boarding School)** yang terdiri dari **4 halaman/section publik utama** plus **sistem Login/Registrasi ("Join Us") dengan Dashboard terpisah untuk User dan Admin**.

### 3.1. Section 1 / Page 1 — Landing Page / Home
Berisi struktur halaman utama sebagai berikut:
1. **Landing Page + Pop Up Waktu Sholat:** Tampilan hero/pembuka website disertai pop-up (modal/floating card/overlay) yang menampilkan info waktu sholat.
2. **Tentang Masjid & IDN:** Penjelasan profil masjid serta kaitannya dengan IDN.
3. **Daily Agenda (Preview Interaktif):** Menampilkan agenda harian dengan kontrol untuk **memilih tanggal dan hari**.
4. **Laporan Artikel:** Menampilkan ringkasan/daftar artikel & laporan terbaru.
5. **About Developer:** Bagian informasi mengenai pembuat/pengembang website.
6. **Footer:** Bagian penutup halaman (navigasi, informasi kontak/masjid, dll).

### 3.2. Section 2 / Page 2 — Prayer Time (Jadwal Sholat)
- Menampilkan detail jadwal sholat meliputi:
  - Waktu **Adzan**
  - Waktu **Iqomah**
  - Informasi **Imam & Lokasi** *(di PDF tertulis `IMAM LOKASI` — perlu dikonfirmasi nanti apakah berupa dua kolom terpisah: Nama Imam dan Lokasi Sholat/Masjid)*
- Mengambil data secara otomatis dari **API eksternal** untuk **7 hari ke depan**.
- Pengunjung dapat memfilter/memilih:
  - **Tanggal**
  - **Hari**
  - **Waktu Sholat** tertentu (misalnya Subuh, Dzuhur, Ashar, Maghrib, Isya).
- Data ini terhubung dengan **Jadwal Sholat Setting** di Dashboard Admin: apabila ada kesalahan data dari API, nilai yang sudah diatur/dikoreksi Admin untuk 7 hari ke depan harus meng-override data API tersebut.

### 3.3. Section 3 / Page 3 — Daily Agenda
- Pengunjung dapat memilih/memfilter **Hari, Tanggal, Bulan, dan Tahun**.
- Sistem menampilkan daftar **Daily Agenda** yang tersedia pada tanggal yang dipilih.
- Sumber data agenda berasal dari **Dashboard Admin (`Create Agenda`)** yang menentukan hari, tanggal, tahun, serta waktu/kapan agenda berlangsung.

### 3.4. Section 4 / Page 4 — News / Article
- Menampilkan seluruh postingan yang dibuat oleh User.
- Postingan User memiliki **2 jenis/bentuk**:
  1. **News / Berita** (berita atau artikel informasi biasa).
  2. **Laporan / Keluhan** (laporan layanan atau keluhan terkait masjid).
- Saat salah satu item diklik/dibuka, tampil halaman/tampilan detail berisi:
  - **Penjelasan lengkap** artikel/keluhan.
  - **Fitur Komentar (Comment)** agar user bisa berdiskusi/berkomentar.
  - Khusus untuk item bertipe **Keluhan / Laporan**, terdapat **Status Penyelesaian** (misalnya: *Terselesaikan* / *Belum Terselesaikan*) yang **dapat diubah oleh Admin**.

### 3.5. Halaman Login & Dashboard ("Join Us")
- **Autentikasi & Role:**
  - User dapat **membuat akun (Register / Sign Up)** sebagai User.
  - Dapat **Login sebagai User** maupun **Login sebagai Admin**.
  - Setelah login, pengguna masuk ke Dashboard sesuai rolenya (**terdapat perbedaan data dan menu antara User dan Admin**).

#### A. Dashboard User
- **Halaman Awal Dashboard User:**
  - Sapaan personal (contoh: `"Halo, [Nama User]"`).
  - **Statistik** (ringkasan statistik relevan untuk user/masjid).
  - Daftar **Berita** dan **Daily Agenda** (agenda yang dibuat Admin muncul di sini juga) serta info lainnya.
- **Menu/Pilihan di Sebelahnya:**
  1. **Tambahkan Article:** Form bagi user untuk membuat postingan baru dengan memilih apakah bentuknya **News/Berita** atau **Laporan/Keluhan**.
  2. **Beri Zakat:** Menampilkan **Goal Zakat** dan progress terkini yang sudah disetting Admin, serta memungkinkan user memberikan/mengirim zakat sejumlah nominal tertentu (menambah data & progress zakat).

#### B. Dashboard Admin
- **Halaman Awal Dashboard Admin:**
  - Sapaan personal (contoh: `"Hi, [Nama Admin]"`).
  - Menampilkan ringkasan dashboard **serta daftar artikel buatan user yang hanya berbentuk News/Berita**. *(Artikel berbentuk Laporan/Keluhan tidak tampil di halaman awal ini, melainkan masuk ke menu Laporan Service)*.
- **Menu Sebelah Kiri (Sidebar Admin):**
  1. **Laporan Service:**
     - Khusus menampung artikel buatan user yang berbentuk **Laporan / Keluhan**.
     - Artikel bertipe *News* **tidak** ditampilkan di sini.
     - Admin dapat memantau dan mengubah status keluhan (*Terselesaikan* / *Belum Terselesaikan*).
  2. **Create Agenda:**
     - Admin memilih **hari, tanggal, (bulan), tahun**, waktu/kapan, dan detail agenda.
     - Agenda yang dibuat otomatis muncul di halaman publik (Section Daily Agenda) dan Dashboard User.
  3. **Maintenance Zakat:**
     - Melihat total zakat yang sudah terkumpul, **Goal Zakat**, dan daftar **siapa saja yang telah mengirim zakat**.
     - Dapat **menambah/mengatur Goal Zakat** (target nominal) yang otomatis muncul di Dashboard User.
     - Mengelola/menambahkan progress zakat sesuai dengan nominal yang diberikan user.
  4. **Jadwal Sholat Setting:**
     - Meskipun jadwal sholat otomatis diambil dari **API**, Admin dapat melakukan pengaturan/koreksi manual apabila ada kesalahan data API untuk **7 hari ke depan** (Adzan, Iqomah, Imam/Lokasi, dll).

---

## 4. Peta Alur Data Antar Modul (Ringkasan Arsitektur)

```text
[API Waktu Sholat] + [Admin: Jadwal Sholat Setting (Override 7 Hari)]
        ├──> Page 1: Pop Up Waktu Sholat
        └──> Page 2: Prayer Time (Adzan, Iqomah, Imam, Lokasi + Filter)

[Admin: Create Agenda]
        ├──> Page 1: Preview Daily Agenda (Pilih Tanggal & Hari)
        ├──> Page 3: Daily Agenda (Pilih Hari, Tanggal, Bulan, Tahun)
        └──> Dashboard User: Info Agenda

[User: Tambahkan Article] ──(Pilih Tipe)──┐
        ├── Tipe: News ──────────────────┼──> Admin Dashboard (Halaman Awal)
        └── Tipe: Laporan/Keluhan ───────┴──> Admin Dashboard (Menu Laporan Service -> Ubah Status)
        └── Keduanya tampil di ─────────────> Page 1 (Laporan Artikel) & Page 4 (Detail + Komentar + Status jika Keluhan)

[Admin: Maintenance Zakat (Set Goal)] ──> [Dashboard User: Beri Zakat]
        ▲                                           │
        └────── Update Progress & Daftar Pengirim ──┘
```

---

## 5. Daftar Hal yang Perlu Dikonfirmasi Saat Memulai Tahap Coding

Saat user sudah kembali membawa *fix design* (atau meminta desain dibuat langsung), konfirmasi hal-hal berikut sebelum menulis kode:
1. **Tech Stack & Bahasa:** Apakah memakai Next.js (Fullstack), React + Vite + Backend terpisah, Laravel, atau stack tertentu sesuai ketentuan tugas sekolah (X RPL)?
2. **Penyimpanan Data & Auth:** Apakah menggunakan database real (misal Supabase / PostgreSQL / MySQL / SQLite + Prisma) atau simulasi lokal terlebih dahulu? Bagaimana akun Admin dibuat/disediakan (*seed account* atau mekanisme khusus)?
3. **Sumber API Jadwal Sholat:** Apakah menggunakan API Indonesia (seperti MyQuran / Kemenag) atau Aladhan API, serta berapa menit default jeda Iqomah jika API hanya menyediakan waktu Adzan?
4. **Alur Zakat:** Apakah fitur *Beri Zakat* berupa form pencatatan nominal + bukti/konfirmasi sederhana, simulasi QRIS, atau terhubung payment gateway?
5. **Detail Kecil dari PDF:**
   - Makna `IMAM LOKASI` pada Page 2 (apakah 2 field terpisah: Nama Imam & Lokasi, atau keterangan lain).
   - Siapa saja yang boleh berkomentar di Page 4 (hanya user yang sudah login atau pengunjung publik juga bisa).
   - Apakah satu Goal Zakat aktif sekaligus atau bisa ada beberapa program/goal zakat bersamaan (*"menambah goal zakat"*).
