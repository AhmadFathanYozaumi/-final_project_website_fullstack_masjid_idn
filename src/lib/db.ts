import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { hashPassword } from "./auth";
import { getJakartaDateString, getJakartaDayName } from "./date-utils";
import type {
  AgendaCategory,
  AgendaItem,
  ArticleComment,
  ArticleItem,
  ArticleType,
  ComplaintStatus,
  MasjidDatabase,
  PrayerName,
  PrayerOverrideEntry,
  UserRecord,
  ZakatGoal,
  ZakatTransaction,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "masjid-db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function createSeedDatabase(): MasjidDatabase {
  const adminId = "usr-admin-1";
  const userAzzamId = "usr-user-1";
  const userRayhanId = "usr-user-2";

  const users: UserRecord[] = [
    {
      id: adminId,
      name: "Ust. Ahmad Fauzan",
      email: "admin@masjid-idn.sch.id",
      whatsapp: "0812-8800-1122",
      category: "Pengurus DKM & Asatidz IDN",
      role: "admin",
      passwordHash: hashPassword("admin123"),
      createdAt: new Date(Date.now() - 14 * 86_400_000).toISOString(),
    },
    {
      id: userAzzamId,
      name: "Azzam Al-Fatih",
      email: "azzam@idn.sch.id",
      whatsapp: "0813-4567-8901",
      category: "Santri IDN Boarding School",
      role: "user",
      passwordHash: hashPassword("user123"),
      createdAt: new Date(Date.now() - 10 * 86_400_000).toISOString(),
    },
    {
      id: userRayhanId,
      name: "Muhammad Rayhan",
      email: "rayhan@idn.sch.id",
      whatsapp: "0857-2233-4455",
      category: "Jamaah Kajian & Majelis",
      role: "user",
      passwordHash: hashPassword("user123"),
      createdAt: new Date(Date.now() - 8 * 86_400_000).toISOString(),
    },
  ];

  const dayOffsets: Array<{
    offset: number;
    title: string;
    description: string;
    timeRange: string;
    speaker: string;
    location: string;
    category: AgendaCategory;
    audience: string;
    imageUrl: string;
  }> = [
    {
      offset: 0,
      title: "Tazkiyatun Nafs: Menemukan Ketenangan di Era Distraksi Digital",
      description:
        "Kajian penyucian jiwa berbasis Kitab Al-Hikam dan relevansinya bagi rutinitas ibadah santri dan jamaah di era modern.",
      timeRange: "18:30 - 20:00 WIB",
      speaker: "Ust. Hilman Fauzi, M.E.Sy",
      location: "Ruang Sholat Utama",
      category: "Kajian",
      audience: "Terbuka Umum",
      imageUrl: "/images/agenda-kajian.jpg",
    },
    {
      offset: 0,
      title: "Build Ethical AI: Pemanfaatan Model Bahasa untuk Studi Fikih",
      description:
        "Praktik pemrograman dan kecerdasan buatan bersama santri IDN untuk mempermudah penelusuran literatur turots secara amanah.",
      timeRange: "16:00 - 17:30 WIB",
      speaker: "Tim Santri IDN Tech",
      location: "Lab Komputer IDN Lt. 2",
      category: "Lab IDN Tech",
      audience: "Santri & Pelajar",
      imageUrl: "/images/idn-coding-lab.jpg",
    },
    {
      offset: 0,
      title: "Halaqah Maktabah & Murojaah Tahfidz 30 Juz",
      description:
        "Bimbingan setoran hafalan Al-Qur'an dan talaqqi sanad bersama asatidz musyrif Masjid Al-Furqon.",
      timeRange: "08:30 - 10:30 WIB",
      speaker: "Ust. M. Ridwan Al-Hafidz",
      location: "Maktabah & Mihrab",
      category: "Tahfidz",
      audience: "Santri & Jamaah",
      imageUrl: "/images/idn-maktabah.jpg",
    },
    {
      offset: 1,
      title: "Halaqah Subuh: Mutqin 30 Juz & Tadabbur Surat Al-Kahfi",
      description:
        "Talaqqi dan penguatan makharijul huruf untuk jamaah umum dan santri berasrama.",
      timeRange: "05:30 - 06:45 WIB",
      speaker: "Syaikh Abdul Karim Al-Yamani",
      location: "Mihrab Utama",
      category: "Tahfidz",
      audience: "Shaf Terbuka",
      imageUrl: "/images/idn-mentoring.jpg",
    },
    {
      offset: 2,
      title: "Fikih Muamalah Kontemporer: Akad Kerja Digital & Remote",
      description:
        "Diskusi syariah mengenai keabsahan transaksi digital, freelancing internasional, dan etika bisnis teknologi.",
      timeRange: "19:30 - 20:45 WIB",
      speaker: "Ust. Erwandi Tarmizi, Ph.D",
      location: "Ruang Sholat Utama",
      category: "Kajian",
      audience: "Terbuka Umum",
      imageUrl: "/images/agenda-kajian.jpg",
    },
    {
      offset: 3,
      title: "Workshop IoT Masjid: Otomasi Sensor Energi & Air Wudhu",
      description:
        "Riset kolaboratif santri RPL & TKJ IDN untuk efisiensi konsumsi air wudhu dan pemantauan panel surya masjid.",
      timeRange: "15:45 - 17:15 WIB",
      speaker: "Ahmad Syarif, S.Kom",
      location: "Laboratorium Coding IDN",
      category: "Lab IDN Tech",
      audience: "Terbatas 25 Peserta",
      imageUrl: "/images/idn-coding-lab.jpg",
    },
    {
      offset: 4,
      title: "Menemani Generasi Alpha: Kurikulum Adab & Literasi Digital",
      description:
        "Panduan praktis ketahanan keluarga dan adab bermedia sosial bagi orang tua dan wali santri IDN.",
      timeRange: "09:00 - 11:30 WIB",
      speaker: "dr. Aisyah Dahlan & Tim",
      location: "Aula Sakinah Lt. 1",
      category: "Keluarga",
      audience: "Wali Santri & Umum",
      imageUrl: "/images/idn-mentoring.jpg",
    },
    {
      offset: 5,
      title: "Jumat Berkah: Berbagi Makan Siang & Sembako Dhuafa",
      description:
        "Penyaluran infaq Jumat jamaah berupa 450 paket makan siang bergizi dan sembako bagi warga sekitar kompleks masjid.",
      timeRange: "12:45 - 13:45 WIB",
      speaker: "Relawan Dapur Berkah IDN",
      location: "Pelataran Masjid Al-Furqon",
      category: "Sosial",
      audience: "Terbuka Umum",
      imageUrl: "/images/hero-mosque.jpg",
    },
    {
      offset: 6,
      title: "Kajian Parenting & Demo Day Karya Santri IDN",
      description:
        "Presentasi aplikasi dakwah dan edukasi karya santri sekaligus silaturahmi wali santri dan pengurus masjid.",
      timeRange: "09:00 - 12:00 WIB",
      speaker: "Tim Asatidz & Santri RPL IDN",
      location: "Auditorium & Masjid Utama",
      category: "Lab IDN Tech",
      audience: "Wali Santri & Umum",
      imageUrl: "/images/idn-maktabah.jpg",
    },
  ];

  const agendas: AgendaItem[] = dayOffsets.map((item, idx) => {
    const date = getJakartaDateString(item.offset);
    return {
      id: `agd-${idx + 1}`,
      title: item.title,
      description: item.description,
      date,
      dayName: getJakartaDayName(date),
      timeRange: item.timeRange,
      speaker: item.speaker,
      location: item.location,
      category: item.category,
      audience: item.audience,
      imageUrl: item.imageUrl,
      createdBy: adminId,
      createdAt: new Date(Date.now() - (7 - idx) * 3_600_000).toISOString(),
    };
  });

  const articles: ArticleItem[] = [
    {
      id: "art-1",
      title: "Pencapaian 70% Energi Mandiri Panel Surya & Daur Ulang Air Wudhu",
      summary:
        "Inisiatif lingkungan ramah iklim Masjid Al-Furqon dan kebun hidroponik produktif yang dirawat harian oleh santri IDN.",
      content:
        "Alhamdulillah, program Eco-Masjid di Masjid Al-Furqon & IDN Boarding School telah mencapai 70% kemandirian energi listrik pada jam operasional siang melalui instalasi 24 panel surya di kanopi halaman timur.\n\nSelain efisiensi energi, air bekas wudhu jamaah kini dialirkan melalui sistem filtrasi alami bertingkat menuju kolam penyiraman taman masjid dan kebun hidroponik santri. Seluruh data pemakaian listrik dan debit air dicatat secara berkala oleh tim santri IDN Tech agar masjid semakin hemat dan berkelanjutan.",
      type: "news",
      categoryTag: "Eco-Masjid",
      imageUrl: "/images/news-ecomasjid.jpg",
      authorId: userAzzamId,
      authorName: "Azzam Al-Fatih",
      createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
      comments: [
        {
          id: "cmt-1",
          authorName: "Ust. Ahmad Fauzan",
          authorRole: "admin",
          content:
            "MasyaAllah, terima kasih kepada tim santri RPL & DKM yang terus mengawal efisiensi energi masjid kita.",
          createdAt: new Date(Date.now() - 36 * 3_600_000).toISOString(),
        },
        {
          id: "cmt-2",
          authorName: "Muhammad Rayhan",
          authorRole: "user",
          content:
            "Semoga sistem filtrasi air wudhunya bisa didokumentasikan jadi modul belajar untuk masjid sekitar juga!",
          createdAt: new Date(Date.now() - 20 * 3_600_000).toISOString(),
        },
      ],
    },
    {
      id: "art-2",
      title: "AC Ruang Sholat Utama Sayap Kanan Kurang Dingin Saat Dzuhur",
      summary:
        "Laporan kondisi pendingin ruangan di area shaf belakang kanan yang mengeluarkan udara hangat ketika jamaah penuh.",
      content:
        "Assalamu'alaikum warahmatullahi wabarakatuh, izin melaporkan kepada pengurus DKM Masjid Al-Furqon. Sejak dua hari terakhir pada waktu Dzuhur dan Ashar, unit AC standing nomor 3 di sayap kanan ruang sholat utama terasa kurang dingin dan terdengar bunyi getaran halus pada bagian kipas.\n\nMohon sekiranya dapat dijadwalkan pengecekan atau pembersihan filter agar kekhusyukan jamaah saat sholat berjamaah tetap terjaga, terutama menjelang sholat Jumat.",
      type: "laporan",
      categoryTag: "Fasilitas Ibadah",
      locationDetail: "Ruang Sholat Utama — Sayap Kanan Shaf 4",
      imageUrl: "/images/hero-mosque.jpg",
      authorId: userAzzamId,
      authorName: "Azzam Al-Fatih",
      status: "belum_terselesaikan",
      createdAt: new Date(Date.now() - 1 * 86_400_000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 86_400_000).toISOString(),
      comments: [
        {
          id: "cmt-3",
          authorName: "Muhammad Rayhan",
          authorRole: "user",
          content:
            "Betul, kemarin saat kajian bakda Maghrib juga sempat terasa agak hangat di sudut kanan.",
          createdAt: new Date(Date.now() - 12 * 3_600_000).toISOString(),
        },
      ],
    },
    {
      id: "art-3",
      title: "Penyaluran Zakat Produktif: 45 Usaha Jamaah & Santri Dhuafa",
      summary:
        "Laporan transparansi penyaluran dana zakat dan infaq terverifikasi untuk beasiswa tahfidz serta modal usaha mikro.",
      content:
        "Berkat amanah para muzakki dan wali santri IDN, unit ZISWAF Masjid Al-Furqon telah menyalurkan dana zakat produktif kepada 45 penerima manfaat di sekitar lingkungan pondok dan jamaah dhuafa.\n\nSetiap transaksi penyaluran dicatat secara transparan lengkap dengan target program di portal website masjid sehingga jamaah dapat memantau progres pengumpulan secara real-time melalui Dashboard User.",
      type: "news",
      categoryTag: "Laporan ZISWAF",
      imageUrl: "/images/idn-mentoring.jpg",
      authorId: userRayhanId,
      authorName: "Muhammad Rayhan",
      createdAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
      comments: [
        {
          id: "cmt-4",
          authorName: "Azzam Al-Fatih",
          authorRole: "user",
          content:
            "Alhamdulillah sangat transparan dan memudahkan jamaah mengecek progres penyaluran.",
          createdAt: new Date(Date.now() - 48 * 3_600_000).toISOString(),
        },
      ],
    },
    {
      id: "art-4",
      title: "Penambahan Rak Sandal & Penunjuk Arah Area Wudhu Santri",
      summary:
        "Usulan penambahan rak alas kaki tambahan dan papan penunjuk arah tempat wudhu putra di selasar utara.",
      content:
        "Ketika jamaah Jumat dan wali santri datang berkunjung di akhir pekan, rak sandal di pintu utama sering penuh sehingga alas kaki meluber ke lantai marmer.\n\nKami mengusulkan penambahan dua rak kayu bertingkat di sisi utara selasar serta pemasangan papan arah menuju area wudhu tambahan.",
      type: "laporan",
      categoryTag: "Kenyamanan Jamaah",
      locationDetail: "Selasar Utara & Pintu Masuk Utama",
      imageUrl: "/images/idn-maktabah.jpg",
      authorId: userRayhanId,
      authorName: "Muhammad Rayhan",
      status: "terselesaikan",
      adminNote:
        "Alhamdulillah dua unit rak sandal jati baru dan papan penunjuk akrilik sudah terpasang pada Kamis pagi.",
      createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
      comments: [
        {
          id: "cmt-5",
          authorName: "Ust. Ahmad Fauzan",
          authorRole: "admin",
          content:
            "Jazakumullahu khairan atas masukannya. Rak tambahan sudah dipasang tim sarpras dan status ditandai terselesaikan.",
          createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
        },
      ],
    },
    {
      id: "art-5",
      title: "Panduan Fikih Keuangan Digital: Akad & Transaksi Modern",
      summary:
        "Rangkuman kajian mingguan asatidz fikih untuk pegiat teknologi mengenai keabsahan rukun transaksi digital.",
      content:
        "Perkembangan layanan finansial syariah digital menuntut para developer muslim memahami kaidah dasar akad jual beli, ijarah, dan wakalah agar produk teknologi yang dibangun bebas dari unsur gharar dan riba.\n\nDalam kajian pekan lalu, dibahas studi kasus pembayaran QRIS ZISWAF, pencatatan dana amanah, serta integrasi transparansi akuntabilitas bagi lembaga masjid.",
      type: "news",
      categoryTag: "Literasi Syariah",
      imageUrl: "/images/idn-coding-lab.jpg",
      authorId: userAzzamId,
      authorName: "Azzam Al-Fatih",
      createdAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
      updatedAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
      comments: [],
    },
    {
      id: "art-6",
      title: "Lampu Taman Area Wudhu Timur Berkedip Saat Malam Hari",
      summary:
        "Lampu sorot jalur menuju tempat wudhu bagian timur mengalami kedipan (flicker) sejak hujan deras kemarin.",
      content:
        "Mohon bantuan tim teknis DKM untuk mengecek kabel atau driver lampu LED taman di koridor menuju tempat wudhu timur. Saat sholat Maghrib dan Isya, lampu berkedip cukup terang dan dikhawatirkan terjadi korsleting jika hujan kembali turun.",
      type: "laporan",
      categoryTag: "Kelistrikan & Keamanan",
      locationDetail: "Koridor Tempat Wudhu Timur",
      imageUrl: "/images/agenda-kajian.jpg",
      authorId: userAzzamId,
      authorName: "Azzam Al-Fatih",
      status: "belum_terselesaikan",
      createdAt: new Date(Date.now() - 10 * 3_600_000).toISOString(),
      updatedAt: new Date(Date.now() - 10 * 3_600_000).toISOString(),
      comments: [],
    },
  ];

  const zakatGoals: ZakatGoal[] = [
    {
      id: "zak-goal-1",
      title: "Beasiswa Tahfidz & Santunan Santri Yatim IDN",
      description:
        "Dana zakat mal & infaq terarah untuk kebutuhan asrama, mushaf, dan pendidikan teknologi santri yatim/dhuafa berprestasi.",
      targetAmount: 50_000_000,
      collectedAmount: 32_500_000,
      isActive: true,
      createdBy: adminId,
      createdAt: new Date(Date.now() - 20 * 86_400_000).toISOString(),
    },
    {
      id: "zak-goal-2",
      title: "Program Sembako & Pangan Dhuafa Sekitar Masjid",
      description:
        "Distribusi paket bahan pangan pokok bulanan bagi keluarga prasejahtera di sekitar kompleks Masjid Al-Furqon.",
      targetAmount: 25_000_000,
      collectedAmount: 14_250_000,
      isActive: true,
      createdBy: adminId,
      createdAt: new Date(Date.now() - 12 * 86_400_000).toISOString(),
    },
  ];

  const zakatTransactions: ZakatTransaction[] = [
    {
      id: "ztx-1",
      goalId: "zak-goal-1",
      goalTitle: "Beasiswa Tahfidz & Santunan Santri Yatim IDN",
      userId: userAzzamId,
      donorName: "Azzam Al-Fatih",
      donorEmail: "azzam@idn.sch.id",
      amount: 1_500_000,
      method: "QRIS Masjid Al-Furqon",
      note: "Semoga berkah untuk adik-adik santri tahfidz.",
      recordedBy: "user",
      status: "terverifikasi",
      createdAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
    },
    {
      id: "ztx-2",
      goalId: "zak-goal-1",
      goalTitle: "Beasiswa Tahfidz & Santunan Santri Yatim IDN",
      donorName: "Bapak Hendra Wijaya",
      donorEmail: "hendra.wijaya@example.com",
      amount: 15_000_000,
      method: "Transfer BSI ZISWAF",
      note: "Zakat Mal Tahunan Keluarga",
      recordedBy: "admin",
      status: "terverifikasi",
      createdAt: new Date(Date.now() - 6 * 86_400_000).toISOString(),
    },
    {
      id: "ztx-3",
      goalId: "zak-goal-1",
      goalTitle: "Beasiswa Tahfidz & Santunan Santri Yatim IDN",
      donorName: "Ibu Siti Aminah",
      amount: 16_000_000,
      method: "Transfer Bank Syariah",
      note: "Titipan zakat perdagangan",
      recordedBy: "admin",
      status: "terverifikasi",
      createdAt: new Date(Date.now() - 9 * 86_400_000).toISOString(),
    },
    {
      id: "ztx-4",
      goalId: "zak-goal-2",
      goalTitle: "Program Sembako & Pangan Dhuafa Sekitar Masjid",
      userId: userRayhanId,
      donorName: "Muhammad Rayhan",
      donorEmail: "rayhan@idn.sch.id",
      amount: 2_250_000,
      method: "QRIS Masjid Al-Furqon",
      note: "Untuk program pangan dhuafa pekan ini",
      recordedBy: "user",
      status: "terverifikasi",
      createdAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
    },
    {
      id: "ztx-5",
      goalId: "zak-goal-2",
      goalTitle: "Program Sembako & Pangan Dhuafa Sekitar Masjid",
      donorName: "Hamba Allah (Jamaah Jumat)",
      amount: 12_000_000,
      method: "Tunai Sekretariat DKM",
      note: "Infaq dan zakat fitrah/mal",
      recordedBy: "admin",
      status: "terverifikasi",
      createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
    },
  ];

  return {
    users,
    agendas,
    articles,
    zakatGoals,
    zakatTransactions,
    prayerOverrides: {},
  };
}

function ensureDbFile(): MasjidDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw) as MasjidDatabase;
}

export async function readDb(): Promise<MasjidDatabase> {
  return ensureDbFile();
}

export async function mutateDb<T>(
  mutator: (db: MasjidDatabase) => T | Promise<T>
): Promise<T> {
  const task = writeQueue.then(async () => {
    const db = ensureDbFile();
    const result = await mutator(db);
    const tmpPath = `${DB_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmpPath, DB_PATH);
    return result;
  });
  writeQueue = task.catch(() => {});
  return task;
}

export async function findUserByEmail(
  email: string
): Promise<UserRecord | undefined> {
  const db = await readDb();
  const normalized = email.trim().toLowerCase();
  return db.users.find((u) => u.email.toLowerCase() === normalized);
}

export async function createUser(input: {
  name: string;
  email: string;
  whatsapp: string;
  category: string;
  password: string;
}): Promise<UserRecord> {
  return mutateDb((db) => {
    const normalized = input.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error("EMAIL_EXISTS");
    }
    const user: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email: normalized,
      whatsapp: input.whatsapp.trim(),
      category: input.category.trim() || "Jamaah Kajian & Majelis",
      role: "user",
      passwordHash: hashPassword(input.password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return user;
  });
}

export async function createAgenda(input: {
  title: string;
  description: string;
  date: string;
  timeRange: string;
  speaker: string;
  location: string;
  category: AgendaCategory;
  audience: string;
  imageUrl?: string;
  createdBy: string;
}): Promise<AgendaItem> {
  return mutateDb((db) => {
    const item: AgendaItem = {
      id: `agd-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title.trim(),
      description: input.description.trim(),
      date: input.date,
      dayName: getJakartaDayName(input.date),
      timeRange: input.timeRange.trim(),
      speaker: input.speaker.trim(),
      location: input.location.trim(),
      category: input.category,
      audience: input.audience.trim() || "Terbuka Umum",
      imageUrl: input.imageUrl || "/images/agenda-kajian.jpg",
      createdBy: input.createdBy,
      createdAt: new Date().toISOString(),
    };
    db.agendas.unshift(item);
    return item;
  });
}

export async function deleteAgenda(id: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.agendas.length;
    db.agendas = db.agendas.filter((a) => a.id !== id);
    return db.agendas.length < before;
  });
}

export async function createArticle(input: {
  title: string;
  summary: string;
  content: string;
  type: ArticleType;
  categoryTag: string;
  locationDetail?: string;
  imageUrl?: string;
  authorId: string;
  authorName: string;
}): Promise<ArticleItem> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const defaultImg =
      input.type === "laporan"
        ? "/images/hero-mosque.jpg"
        : "/images/news-ecomasjid.jpg";
    const article: ArticleItem = {
      id: `art-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title.trim(),
      summary:
        input.summary.trim() || input.content.trim().slice(0, 140) + "...",
      content: input.content.trim(),
      type: input.type,
      categoryTag:
        input.categoryTag.trim() ||
        (input.type === "laporan" ? "Laporan Fasilitas" : "Berita Masjid"),
      locationDetail: input.locationDetail?.trim() || undefined,
      imageUrl: input.imageUrl || defaultImg,
      authorId: input.authorId,
      authorName: input.authorName,
      status: input.type === "laporan" ? "belum_terselesaikan" : undefined,
      createdAt: now,
      updatedAt: now,
      comments: [],
    };
    db.articles.unshift(article);
    return article;
  });
}

export async function addArticleComment(
  articleId: string,
  comment: Omit<ArticleComment, "id" | "createdAt">
): Promise<ArticleItem | null> {
  return mutateDb((db) => {
    const target = db.articles.find((a) => a.id === articleId);
    if (!target) return null;
    const entry: ArticleComment = {
      id: `cmt-${crypto.randomUUID().slice(0, 8)}`,
      authorName: comment.authorName.trim(),
      authorRole: comment.authorRole,
      content: comment.content.trim(),
      createdAt: new Date().toISOString(),
    };
    target.comments.push(entry);
    target.updatedAt = new Date().toISOString();
    return target;
  });
}

export async function updateComplaintStatus(
  articleId: string,
  status: ComplaintStatus,
  adminNote?: string
): Promise<ArticleItem | null> {
  return mutateDb((db) => {
    const target = db.articles.find((a) => a.id === articleId);
    if (!target || target.type !== "laporan") return null;
    target.status = status;
    if (adminNote !== undefined && adminNote.trim().length > 0) {
      target.adminNote = adminNote.trim();
    }
    target.updatedAt = new Date().toISOString();
    return target;
  });
}

export async function createZakatGoal(input: {
  title: string;
  description: string;
  targetAmount: number;
  createdBy: string;
}): Promise<ZakatGoal> {
  return mutateDb((db) => {
    const goal: ZakatGoal = {
      id: `zak-goal-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title.trim(),
      description: input.description.trim(),
      targetAmount: Math.max(100_000, Math.round(input.targetAmount)),
      collectedAmount: 0,
      isActive: true,
      createdBy: input.createdBy,
      createdAt: new Date().toISOString(),
    };
    db.zakatGoals.unshift(goal);
    return goal;
  });
}

export async function updateZakatGoalTarget(
  goalId: string,
  targetAmount: number,
  isActive?: boolean
): Promise<ZakatGoal | null> {
  return mutateDb((db) => {
    const goal = db.zakatGoals.find((g) => g.id === goalId);
    if (!goal) return null;
    goal.targetAmount = Math.max(100_000, Math.round(targetAmount));
    if (typeof isActive === "boolean") {
      goal.isActive = isActive;
    }
    return goal;
  });
}

export async function recordZakatTransaction(input: {
  goalId: string;
  userId?: string;
  donorName: string;
  donorEmail?: string;
  amount: number;
  method: string;
  note?: string;
  recordedBy: "user" | "admin";
}): Promise<{ goal: ZakatGoal; transaction: ZakatTransaction } | null> {
  return mutateDb((db) => {
    const goal = db.zakatGoals.find((g) => g.id === input.goalId);
    if (!goal) return null;
    const cleanAmount = Math.max(1_000, Math.round(input.amount));
    const tx: ZakatTransaction = {
      id: `ztx-${crypto.randomUUID().slice(0, 8)}`,
      goalId: goal.id,
      goalTitle: goal.title,
      userId: input.userId,
      donorName: input.donorName.trim(),
      donorEmail: input.donorEmail,
      amount: cleanAmount,
      method: input.method.trim() || "QRIS Masjid Al-Furqon",
      note: input.note?.trim() || undefined,
      recordedBy: input.recordedBy,
      status: "terverifikasi",
      createdAt: new Date().toISOString(),
    };
    db.zakatTransactions.unshift(tx);
    goal.collectedAmount += cleanAmount;
    return { goal, transaction: tx };
  });
}

export async function savePrayerOverride(input: {
  date: string;
  updatedBy: string;
  slots: Partial<Record<PrayerName, PrayerOverrideEntry>>;
}): Promise<void> {
  await mutateDb((db) => {
    const existing = db.prayerOverrides[input.date]?.slots ?? {};
    db.prayerOverrides[input.date] = {
      date: input.date,
      updatedAt: new Date().toISOString(),
      updatedBy: input.updatedBy,
      slots: {
        ...existing,
        ...input.slots,
      },
    };
  });
}

export async function clearPrayerOverride(date: string): Promise<void> {
  await mutateDb((db) => {
    delete db.prayerOverrides[date];
  });
}
