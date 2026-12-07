import { NextRequest, NextResponse } from "next/server";
import { mutateDb, readDb } from "@/lib/serverDb";
import type { DbUser } from "@/types/test";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get("phone")?.replace(/\D/g, "");
  const db = await readDb();

  if (phone) {
    const user = db.users.find((u) => u.phone === phone) ?? null;
    return NextResponse.json({ user });
  }

  // Public peer list (only non-blocked real users, no phone exposed)
  const peers = db.users
    .filter((u) => !u.isBlocked)
    .slice(0, 20)
    .map((u) => ({
      id: u.id,
      name: u.name,
      studentClass: u.studentClass,
      plan: u.plan,
      xp: u.xp,
    }));

  return NextResponse.json({ peers });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      studentClass?: string;
    };
    const name = (body.name ?? "").trim();
    const phone = (body.phone ?? "").replace(/\D/g, "");
    const studentClass = (body.studentClass ?? "12th").trim() || "12th";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Kripya apna sahi naam likhein." },
        { status: 400 }
      );
    }
    if (phone.length !== 10) {
      return NextResponse.json(
        { error: "Kripya 10 digit ka valid phone number dalein." },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const existingIdx = db.users.findIndex((u) => u.phone === phone);
      if (existingIdx !== -1) {
        const existing = db.users[existingIdx];
        if (existing.isBlocked) {
          return { blocked: true as const };
        }
        const updated: DbUser = {
          ...existing,
          name,
          studentClass,
          lastLoginAt: new Date().toISOString(),
        };
        db.users[existingIdx] = updated;
        return { blocked: false as const, user: updated };
      }

      const now = new Date().toISOString();
      const created: DbUser = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        phone,
        studentClass,
        plan: "Free",
        isBlocked: false,
        xp: 0,
        streakDays: 1,
        lastClaimDate: null,
        quizzesPlayed: 0,
        focusMinutes: 0,
        createdAt: now,
        lastLoginAt: now,
      };
      db.users.unshift(created);
      return { blocked: false as const, user: created };
    });

    if (result.blocked) {
      return NextResponse.json(
        { error: "Aapka account Admin dwara block kiya gaya hai." },
        { status: 403 }
      );
    }

    return NextResponse.json({ user: result.user });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
