import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createArticle, readDb } from "@/lib/db";
import type { ArticleType } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const typeFilter = searchParams.get("type");
  const db = await readDb();

  let articles = [...db.articles].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  if (typeFilter === "news" || typeFilter === "laporan") {
    articles = articles.filter((a) => a.type === typeFilter);
  }
  return NextResponse.json({ articles });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu untuk menambahkan artikel." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      summary?: string;
      content?: string;
      type?: ArticleType;
      categoryTag?: string;
      locationDetail?: string;
      imageUrl?: string;
    };

    if (!body.title?.trim() || !body.content?.trim()) {
      return NextResponse.json(
        { error: "Judul dan isi penjelasan artikel wajib diisi." },
        { status: 400 }
      );
    }

    const articleType: ArticleType =
      body.type === "laporan" ? "laporan" : "news";

    const created = await createArticle({
      title: body.title,
      summary: body.summary || "",
      content: body.content,
      type: articleType,
      categoryTag: body.categoryTag || "",
      locationDetail: body.locationDetail,
      imageUrl: body.imageUrl,
      authorId: session.id,
      authorName: session.name,
    });

    return NextResponse.json({ article: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan artikel atau laporan." },
      { status: 500 }
    );
  }
}
