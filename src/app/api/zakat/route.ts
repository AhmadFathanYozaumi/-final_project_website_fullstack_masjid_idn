import { NextResponse } from "next/server";
import { getSessionUser, requireSession } from "@/lib/auth";
import {
  createZakatGoal,
  readDb,
  recordZakatTransaction,
  updateZakatGoalTarget,
} from "@/lib/db";

export async function GET() {
  const session = await getSessionUser();
  const db = await readDb();

  const goals = db.zakatGoals;
  const totalCollected = goals.reduce((acc, g) => acc + g.collectedAmount, 0);
  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);

  if (session?.role === "admin") {
    return NextResponse.json({
      goals,
      totalCollected,
      totalTarget,
      transactions: db.zakatTransactions,
      registeredUsers: db.users
        .filter((u) => u.role === "user")
        .map((u) => ({ id: u.id, name: u.name, email: u.email })),
    });
  }

  if (session?.role === "user") {
    const myTransactions = db.zakatTransactions.filter(
      (t) => t.userId === session.id
    );
    return NextResponse.json({
      goals,
      totalCollected,
      totalTarget,
      myTransactions,
      donorCount: db.zakatTransactions.length,
    });
  }

  return NextResponse.json({
    goals,
    totalCollected,
    totalTarget,
    donorCount: db.zakatTransactions.length,
  });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login untuk menyalurkan atau mencatat zakat." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      goalId?: string;
      amount?: number;
      method?: string;
      note?: string;
      donorName?: string;
      donorUserId?: string;
    };

    if (!body.goalId || !body.amount || Number(body.amount) < 1000) {
      return NextResponse.json(
        { error: "Pilih tujuan zakat dan nominal minimal Rp 1.000." },
        { status: 400 }
      );
    }

    const isAdminAction = session.role === "admin" && Boolean(body.donorName);
    const db = await readDb();
    let targetUserId: string | undefined = session.id;
    let donorName = session.name;
    let donorEmail: string | undefined = session.email;

    if (isAdminAction) {
      donorName = body.donorName!.trim();
      const matchedUser = db.users.find(
        (u) => u.id === body.donorUserId || u.name === donorName
      );
      targetUserId = matchedUser?.id;
      donorEmail = matchedUser?.email;
    }

    const result = await recordZakatTransaction({
      goalId: body.goalId,
      userId: targetUserId,
      donorName,
      donorEmail,
      amount: Number(body.amount),
      method: body.method || "QRIS Masjid Al-Furqon",
      note: body.note,
      recordedBy: isAdminAction ? "admin" : "user",
    });

    if (!result) {
      return NextResponse.json(
        { error: "Program goal zakat tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal mencatat transaksi zakat." },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const admin = await requireSession("admin");
  if (!admin) {
    return NextResponse.json(
      { error: "Hanya Admin yang dapat mengatur Goal Zakat." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      action?: "create" | "update";
      goalId?: string;
      title?: string;
      description?: string;
      targetAmount?: number;
      isActive?: boolean;
    };

    if (body.action === "update" && body.goalId && body.targetAmount) {
      const updated = await updateZakatGoalTarget(
        body.goalId,
        Number(body.targetAmount),
        body.isActive
      );
      if (!updated) {
        return NextResponse.json(
          { error: "Goal Zakat tidak ditemukan." },
          { status: 404 }
        );
      }
      return NextResponse.json({ goal: updated });
    }

    if (!body.title?.trim() || !body.targetAmount) {
      return NextResponse.json(
        { error: "Judul program dan nominal target Goal Zakat wajib diisi." },
        { status: 400 }
      );
    }

    const created = await createZakatGoal({
      title: body.title,
      description:
        body.description || "Program penyaluran zakat Masjid Al-Furqon & IDN.",
      targetAmount: Number(body.targetAmount),
      createdBy: admin.id,
    });

    return NextResponse.json({ goal: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui Goal Zakat." },
      { status: 500 }
    );
  }
}
