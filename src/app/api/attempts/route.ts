import { NextRequest, NextResponse } from "next/server";
import { mutateDb, readDb, syncAttemptToSupabase } from "@/lib/serverDb";
import type { TestAttempt } from "@/types/test";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const phone = searchParams.get("phone")?.replace(/\D/g, "");
  const db = await readDb();

  if (id) {
    const attempt = db.attempts.find((a) => a.id === id) ?? null;
    const test = attempt
      ? db.tests.find((t) => t.id === attempt.testId) ?? null
      : null;
    return NextResponse.json({ attempt, test });
  }

  const list = phone
    ? db.attempts.filter((a) => a.userPhone === phone)
    : db.attempts;
  return NextResponse.json({ attempts: list });
}

export async function POST(req: NextRequest) {
  try {
    const attempt = (await req.json()) as TestAttempt;
    if (!attempt?.id || !attempt?.testId) {
      return NextResponse.json({ error: "Invalid attempt" }, { status: 400 });
    }

    await mutateDb((db) => {
      const exists = db.attempts.some((a) => a.id === attempt.id);
      if (!exists) {
        db.attempts.unshift(attempt);
      }
      if (attempt.userPhone) {
        const uIdx = db.users.findIndex((u) => u.phone === attempt.userPhone);
        if (uIdx !== -1) {
          db.users[uIdx] = {
            ...db.users[uIdx],
            xp: db.users[uIdx].xp + 50 + attempt.correctCount * 5,
          };
        }
      }
    });

    await syncAttemptToSupabase(attempt);
    return NextResponse.json({ attempt });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
