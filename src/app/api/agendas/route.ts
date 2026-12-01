import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { createAgenda, deleteAgenda, readDb } from "@/lib/db";
import type { AgendaCategory } from "@/lib/types";

export async function GET() {
  const db = await readDb();
  const agendas = [...db.agendas].sort((a, b) => a.date.localeCompare(b.date));
  return NextResponse.json({ agendas });
}

export async function POST(req: Request) {
  const admin = await requireSession("admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Hanya Admin yang dapat membuat agenda baru." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      description?: string;
      date?: string;
      timeRange?: string;
      speaker?: string;
      location?: string;
      category?: AgendaCategory;
      audience?: string;
      imageUrl?: string;
    };

    if (!body.title?.trim() || !body.date || !body.timeRange?.trim()) {
      return NextResponse.json(
        { error: "Judul, tanggal, dan jam agenda wajib diisi." },
        { status: 400 }
      );
    }

    const created = await createAgenda({
      title: body.title,
      description:
        body.description || "Agenda kegiatan Masjid Al-Furqon & IDN.",
      date: body.date,
      timeRange: body.timeRange,
      speaker: body.speaker || "Dewan Asatidz Masjid Al-Furqon",
      location: body.location || "Ruang Sholat Utama",
      category: body.category || "Kajian",
      audience: body.audience || "Terbuka Umum",
      imageUrl: body.imageUrl,
      createdBy: admin.id,
    });

    return NextResponse.json({ agenda: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambahkan agenda baru." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const admin = await requireSession("admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Hanya Admin yang dapat menghapus agenda." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "ID agenda diperlukan." },
      { status: 400 }
    );
  }

  const removed = await deleteAgenda(id);
  if (!removed) {
    return NextResponse.json(
      { error: "Agenda tidak ditemukan." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
