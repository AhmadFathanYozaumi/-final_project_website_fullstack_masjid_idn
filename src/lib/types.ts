export type UserRole = "user" | "admin";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  category: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  category: string;
  role: UserRole;
}

export type PrayerName = "Subuh" | "Dzuhur" | "Ashar" | "Maghrib" | "Isya";

export interface PrayerSlot {
  name: PrayerName;
  adzan: string; // HH:mm
  iqomah: string; // HH:mm
  imam: string;
  lokasi: string;
  isOverridden?: boolean;
}

export interface PrayerDaySchedule {
  date: string; // YYYY-MM-DD
  dayName: string; // Senin..Ahad
  readableDate: string; // 29 November 2026
  hijriDate?: string;
  source: "API Otomatis" | "Disesuaikan Admin" | "Jadwal Lokal IDN";
  locationLabel: string;
  syuruq: string;
  prayers: PrayerSlot[];
}

export interface PrayerOverrideEntry {
  adzan?: string;
  iqomah?: string;
  imam?: string;
  lokasi?: string;
}

export interface PrayerOverrideDay {
  date: string; // YYYY-MM-DD
  updatedAt: string;
  updatedBy: string;
  slots: Partial<Record<PrayerName, PrayerOverrideEntry>>;
}

export type AgendaCategory =
  | "Kajian"
  | "Lab IDN Tech"
  | "Tahfidz"
  | "Keluarga"
  | "Sosial";

export interface AgendaItem {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  dayName: string; // Senin..Ahad
  timeRange: string; // e.g. "18:30 - 20:00 WIB"
  speaker: string;
  location: string;
  category: AgendaCategory;
  audience: string;
  imageUrl?: string;
  createdBy: string;
  createdAt: string;
}

export type ArticleType = "news" | "laporan";
export type ComplaintStatus = "belum_terselesaikan" | "terselesaikan";

export interface ArticleComment {
  id: string;
  authorName: string;
  authorRole: UserRole | "guest";
  content: string;
  createdAt: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  type: ArticleType;
  categoryTag: string;
  locationDetail?: string;
  imageUrl?: string;
  authorId: string;
  authorName: string;
  status?: ComplaintStatus; // Only relevant when type === 'laporan'
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
  comments: ArticleComment[];
}

export interface ZakatGoal {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  collectedAmount: number;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
}

export interface ZakatTransaction {
  id: string;
  goalId: string;
  goalTitle: string;
  userId?: string;
  donorName: string;
  donorEmail?: string;
  amount: number;
  method: string;
  note?: string;
  recordedBy: "user" | "admin";
  status: "tercatat" | "terverifikasi";
  createdAt: string;
}

export interface MasjidDatabase {
  users: UserRecord[];
  agendas: AgendaItem[];
  articles: ArticleItem[];
  zakatGoals: ZakatGoal[];
  zakatTransactions: ZakatTransaction[];
  prayerOverrides: Record<string, PrayerOverrideDay>;
}
