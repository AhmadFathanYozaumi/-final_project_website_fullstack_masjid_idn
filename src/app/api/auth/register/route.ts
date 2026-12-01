import { NextResponse } from "next/server";
import { setSessionCookie, toSessionUser } from "@/lib/auth";
import { createUser } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      whatsapp?: string;
      category?: string;
      password?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const whatsapp = body.whatsapp?.trim() ?? "";
    const category = body.category?.trim() ?? "Jamaah Kajian & Majelis";
    const password = body.password ?? "";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Nama lengkap, email, dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const user = await createUser({
      name,
      email,
      whatsapp: whatsapp || "-",
      category,
      password,
    });

    const sessionUser = toSessionUser(user);
    await setSessionCookie(sessionUser);

    return NextResponse.json({ user: sessionUser }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar. Silakan masuk (login)." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun baru." },
      { status: 500 }
    );
  }
}
