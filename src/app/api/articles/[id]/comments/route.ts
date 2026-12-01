import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { addArticleComment } from "@/lib/db";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getSessionUser();
    const body = (await req.json()) as {
      authorName?: string;
      content?: string;
    };

    const content = body.content?.trim() ?? "";
    if (!content) {
      return NextResponse.json(
        { error: "Isi komentar tidak boleh kosong." },
        { status: 400 }
      );
    }

    const authorName = session
      ? session.name
      : body.authorName?.trim() || "Jamaah Pengunjung";

    const updated = await addArticleComment(id, {
      authorName,
      authorRole: session ? session.role : "guest",
      content,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Artikel tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ article: updated }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambahkan komentar." },
      { status: 500 }
    );
  }
}
