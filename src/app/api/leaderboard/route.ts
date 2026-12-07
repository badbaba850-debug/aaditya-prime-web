import { NextResponse } from "next/server";
import { readDb } from "@/lib/serverDb";
import type { TopperEntry } from "@/data/homeFeed";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();

  const buildExamBoard = (exam: "JEE" | "NEET"): TopperEntry[] => {
    const bestByUser = new Map<
      string,
      {
        name: string;
        exam: "JEE" | "NEET";
        marks: number;
        maxMarks: number;
        percentile: number;
      }
    >();

    for (const att of db.attempts) {
      if (att.exam !== exam) continue;
      const key = att.userPhone || att.userName || att.id;
      const name = att.userName || "Student";
      const existing = bestByUser.get(key);
      if (!existing || att.totalMarks > existing.marks) {
        bestByUser.set(key, {
          name,
          exam,
          marks: att.totalMarks,
          maxMarks: att.maxMarks,
          percentile: att.percentile,
        });
      }
    }

    return Array.from(bestByUser.values())
      .sort((a, b) => b.marks - a.marks || b.percentile - a.percentile)
      .map((item, idx) => ({
        rank: idx + 1,
        name: item.name,
        city: "India",
        exam: item.exam,
        score: `${item.marks} / ${item.maxMarks}`,
        percentile: `${item.percentile} %ile`,
      }));
  };

  const xpBoard = db.users
    .filter((u) => !u.isBlocked)
    .sort((a, b) => b.xp - a.xp)
    .map((u, idx) => ({
      rank: idx + 1,
      name: u.name,
      studentClass: u.studentClass,
      xp: u.xp,
      streak: u.streakDays,
      plan: u.plan,
    }));

  return NextResponse.json({
    jee: buildExamBoard("JEE"),
    neet: buildExamBoard("NEET"),
    xpLeaderboard: xpBoard,
  });
}
