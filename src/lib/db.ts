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
        "Kajian penyucian jiwa berbasis Kitab Al-Hikam di ruang sholat utama Masjid Al-Furqon bersama jamaah dan santri.",
      timeRange: "18:30 - 20:00 WIB",
      speaker: "Ust. Hilman Fauzi, M.E.Sy",
      location: "Ruang Sholat Utama",
      category: "Kajian",
      audience: "Terbuka Umum",
      imageUrl: "/images/shaf%20depan%20masjid-real.jpg",
    },
    {
      offset: 0,
      title: "Build Ethical AI: Pemanfaatan Teknologi untuk Studi Fikih",
      description:
        "Diskusi santai dan praktik teknologi etis bersama santri IDN di serambi terbuka masjid untuk literasi digital Islami.",
      timeRange: "16:00 - 17:30 WIB",
      speaker: "Tim Santri IDN Tech",
      location: "Selasar Serbaguna Masjid",
      category: "Lab IDN Tech",
      audience: "Santri & Pelajar",
      imageUrl: "/images/belakang%20masjid-real.jpg",
    },
    {
      offset: 0,
      title: "Halaqah Maktabah & Murojaah Tahfidz 30 Juz",
      description:
        "Bimbingan setoran hafalan Al-Qur'an dan talaqqi sanad bersama asatidz musyrif di area shaf masjid.",
      timeRange: "08:30 - 10:30 WIB",
      speaker: "Ust. M. Ridwan Al-Hafidz",
      location: "Shaf Masjid & Maktabah",
      category: "Tahfidz",
      audience: "Santri & Jamaah",
      imageUrl: "/images/halakoh-real.jpg",
    },
    {
      offset: 1,
      title: "Halaqah Subuh: Mutqin 30 Juz & Tadabbur Al-Qur'an",
      description:
        "Talaqqi dan penguatan makharijul huruf dengan mushaf wakaf untuk jamaah umum dan santri berasrama.",
      timeRange: "05:30 - 06:45 WIB",
      speaker: "Syaikh Abdul Karim Al-Yamani",
      location: "Ruang Sholat Utama",
      category: "Tahfidz",
      audience: "Shaf Terbuka",
      imageUrl: "/images/al%20qur'an-real.jpg",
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
      imageUrl: "/images/dalam%20mesjid-real.jpg",
    },
    {
      offset: 3,
      title: "Workshop IoT & Lingkungan Asri: Efisiensi Air Wudhu Masjid",
      description:
        "Riset kolaboratif santri RPL & TKJ IDN untuk efisiensi air wudhu serta pelestarian lingkungan sekitar masjid.",
      timeRange: "15:45 - 17:15 WIB",
      speaker: "Ahmad Syarif, S.Kom",
      location: "Serambi Timur Masjid IDN",
      category: "Lab IDN Tech",
      audience: "Terbatas 25 Peserta",
      imageUrl: "/images/pemandangan%20masjid-real.jpg",
    },
    {
      offset: 4,
      title: "Menemani Generasi Alpha: Kurikulum Adab & Literasi Digital",
      description:
        "Panduan praktis ketahanan keluarga dan adab bermedia sosial bagi orang tua dan wali santri IDN.",
      timeRange: "09:00 - 11:30 WIB",
      speaker: "dr. Aisyah Dahlan & Tim",
      location: "Aula Serbaguna Masjid",
      category: "Keluarga",
      audience: "Wali Santri & Umum",
      imageUrl: "/images/belakang%20masjid-real.jpg",
    },
    {
      offset: 5,
      title: "Jumat Berkah: Berbagi Makan Siang & Sembako Dhuafa",
      description:
        "Penyaluran infaq Jumat jamaah berupa paket makan siang bergizi dan sembako di pelataran Masjid IDN.",
      timeRange: "12:45 - 13:45 WIB",
      speaker: "Relawan Dapur Berkah IDN",
      location: "Pelataran Masjid Al-Furqon",
      category: "Sosial",
      audience: "Terbuka Umum",
      imageUrl: "/images/masjid-real.jpg",
    },
    {
      offset: 6,
      title: "Kajian Adab Penuntut Ilmu & Khataman Al-Qur'an Santri",
      description:
        "Pembinaan adab, doa bersama, dan silaturahmi wali santri serta pengurus masjid di kompleks IDN Boarding School.",
      timeRange: "09:00 - 12:00 WIB",
      speaker: "Tim Asatidz & Santri IDN",
      location: "Masjid Utama IDN",
      category: "Tahfidz",
      audience: "Wali Santri & Umum",
      imageUrl: "/images/rak%20masjid-real.jpg",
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
      title: "Menjaga Lingkungan Asri & Kebersihan Kompleks Masjid IDN",
      summary:
        "Inisiatif perawatan taman masjid, area persawahan hijau sekitar pondok, dan pengelolaan kebersihan lingkungan oleh santri.",
      content:
        "Alhamdulillah, lingkungan sekitar Masjid Al-Furqon & IDN Boarding School senantiasa terjaga keasriannya dengan hamparan sawah hijau dan perbukitan yang menyejukkan suasana ibadah.\n\nSetiap pekan, santri dan pengurus masjid bergotong-royong merawat taman, jalur setapak pelataran, serta menjaga kebersihan serambi masjid agar jamaah merasa nyaman beribadah maupun bermurojaah di teras masjid.",
      type: "news",
      categoryTag: "Lingkungan Masjid",
      imageUrl: "/images/pemandangan%20masjid-real.jpg",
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
            "MasyaAllah, terima kasih kepada seluruh santri yang rutin menjaga kebersihan pelataran dan serambi masjid kita.",
          createdAt: new Date(Date.now() - 36 * 3_600_000).toISOString(),
        },
        {
          id: "cmt-2",
          authorName: "Muhammad Rayhan",
          authorRole: "user",
          content:
            "Suasana pagi hari dari serambi masjid benar-benar menenangkan untuk murojaah hafalan!",
          createdAt: new Date(Date.now() - 20 * 3_600_000).toISOString(),
        },
      ],
    },
    {
      id: "art-2",
      title: "Kipas Angin Ruang Sholat Utama Sayap Kanan Perlu Perawatan",
      summary:
        "Laporan kondisi kipas angin dinding di area shaf kanan ruang sholat utama yang berputar lambat saat jamaah penuh.",
      content:
        "Assalamu'alaikum warahmatullahi wabarakatuh, izin melaporkan kepada pengurus DKM Masjid Al-Furqon. Sejak dua hari terakhir pada waktu Dzuhur dan Ashar, kipas angin dinding di tiang sayap kanan ruang sholat utama terasa kurang kencang putarannya dan berdebu di bagian baling-baling.\n\nMohon sekiranya dapat dijadwalkan pembersihan atau pengecekan kelistrikan agar kenyamanan jamaah saat sholat berjamaah tetap terjaga, terutama menjelang sholat Jumat.",
      type: "laporan",
      categoryTag: "Fasilitas Ibadah",
      locationDetail: "Ruang Sholat Utama — Sayap Kanan",
      imageUrl: "/images/dalam%20mesjid-real.jpg",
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
            "Betul, kemarin saat kajian bakda Maghrib juga sempat terasa kurang sejuk di sudut kanan.",
          createdAt: new Date(Date.now() - 12 * 3_600_000).toISOString(),
        },
      ],
    },
    {
      id: "art-3",
      title: "Program Halaqah Tahfidz & Penyaluran ZISWAF Pendidikan Santri",
      summary:
        "Laporan kegiatan halaqah Al-Qur'an santri serta penyaluran dana zakat terverifikasi untuk beasiswa tahfidz dan kebutuhan ibadah.",
      content:
        "Berkat amanah para muzakki dan wali santri IDN, unit ZISWAF Masjid Al-Furqon terus mendukung pembinaan halaqah tahfidz Al-Qur'an serta menyalurkan bantuan pendidikan kepada para santri dan jamaah dhuafa di sekitar pondok.\n\nSetiap transaksi penyaluran dicatat secara transparan lengkap dengan target program di portal website masjid sehingga jamaah dapat memantau progres pengumpulan secara langsung melalui Dashboard User.",
      type: "news",
      categoryTag: "Laporan ZISWAF",
      imageUrl: "/images/halakoh-real.jpg",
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
      title: "Penataan Rak Mushaf Al-Qur'an & Perlengkapan Ibadah Masjid",
      summary:
        "Usulan perapihan rak mushaf Al-Qur'an wakaf serta penambahan rak khusus minyak wangi sunnah dan perlengkapan sholat.",
      content:
        "Ketika jamaah Jumat dan peserta kajian bertambah banyak, rak penyimpanan mushaf Al-Qur'an wakaf dan perlengkapan ibadah di sisi dinding sering penuh.\n\nKami mengusulkan penataan ulang rak mushaf dan penyediaan tempat khusus untuk perlengkapan ibadah agar lebih rapi dan mudah dijangkau jamaah.",
      type: "laporan",
      categoryTag: "Kenyamanan Jamaah",
      locationDetail: "Rak Sisi Dinding Ruang Sholat",
      imageUrl: "/images/rak%20masjid-real.jpg",
      authorId: userRayhanId,
      authorName: "Muhammad Rayhan",
      status: "terselesaikan",
      adminNote:
        "Alhamdulillah rak mushaf Al-Qur'an dan rak perlengkapan ibadah sudah ditata ulang dan dibersihkan oleh tim DKM.",
      createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
      comments: [
        {
          id: "cmt-5",
          authorName: "Ust. Ahmad Fauzan",
          authorRole: "admin",
          content:
            "Jazakumullahu khairan atas masukannya. Rak mushaf sudah dirapikan oleh tim sarpras dan status ditandai terselesaikan.",
          createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
        },
      ],
    },
    {
      id: "art-5",
      title: "Gerakan Wakaf Mushaf Al-Qur'an & Maktabah Santri IDN",
      summary:
        "Dokumentasi koleksi mushaf Al-Qur'an wakaf di masjid serta ajakan menjaga adab merawat kitab suci di lingkungan pesantren.",
      content:
        "Alhamdulillah, puluhan mushaf Al-Qur'an wakaf yang tersusun di lemari maktabah Masjid Al-Furqon rutin dimanfaatkan oleh ratusan santri IDN setiap pagi dan petang untuk halaqah tahfidz.\n\nMelalui kabar ini, DKM mengajak seluruh jamaah untuk terus menjaga kebersihan mushaf serta mendukung program pembaruan sampul mushaf agar awet digunakan jangka panjang.",
      type: "news",
      categoryTag: "Maktabah & Wakaf",
      imageUrl: "/images/al%20qur'an-real.jpg",
      authorId: userAzzamId,
      authorName: "Azzam Al-Fatih",
      createdAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
      updatedAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
      comments: [],
    },
    {
      id: "art-6",
      title: "Penerangan Selasar Belakang & Area Serbaguna Saat Malam Hari",
      summary:
        "Beberapa lampu di atap aula terbuka bagian belakang masjid perlu pengecekan tambahan ketika digunakan kajian malam.",
      content:
        "Mohon bantuan tim teknis DKM untuk mengecek sakelar dan lampu penerangan di bagian atap selasar belakang masjid. Saat malam hari setelah Isya, area belakang cukup redup ketika santri menggunakannya untuk diskusi kelompok dan halaqah.",
      type: "laporan",
      categoryTag: "Kelistrikan & Keamanan",
      locationDetail: "Aula Terbuka Belakang Masjid",
      imageUrl: "/images/belakang%20masjid-real.jpg",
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
    const categoryDefaultImage: Record<AgendaCategory, string> = {
      Kajian: "/images/shaf%20depan%20masjid-real.jpg",
      "Lab IDN Tech": "/images/belakang%20masjid-real.jpg",
      Tahfidz: "/images/halakoh-real.jpg",
      Keluarga: "/images/pemandangan%20masjid-real.jpg",
      Sosial: "/images/masjid-real.jpg",
    };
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
      imageUrl: input.imageUrl || categoryDefaultImage[input.category] || "/images/masjid-real.jpg",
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
        ? "/images/dalam%20mesjid-real.jpg"
        : "/images/masjid-real.jpg";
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
