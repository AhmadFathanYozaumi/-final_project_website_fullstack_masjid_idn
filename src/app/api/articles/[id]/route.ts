import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { readDb, updateComplaintStatus } from "@/lib/db";
import type { ComplaintStatus } from "@/lib/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  const article = db.articles.find((a) => a.id === id);
  if (!article) {
    return NextResponse.json(
      { error: "Artikel atau laporan tidak ditemukan." },
      { status: 404 }
    );
  }
  return NextResponse.json({ article });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireSession("admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Hanya Admin yang dapat mengubah status keluhan." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      status?: ComplaintStatus;
      adminNote?: string;
    };

    if (
      body.status !== "terselesaikan" &&
      body.status !== "belum_terselesaikan"
    ) {
      return NextResponse.json(
        { error: "Status keluhan tidak valid." },
        { status: 400 }
      );
    }

    const updated = await updateComplaintStatus(id, body.status, body.adminNote);
    if (!updated) {
      return NextResponse.json(
        { error: "Laporan keluhan tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ article: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui status keluhan." },
      { status: 500 }
    );
  }
}
