import { loadAllLocalAttempts } from "@/lib/supabase";
import type { MockTest, SubjectName } from "@/types/test";

export interface PlannerTask {
  id: string;
  subject: SubjectName;
  topic: string;
  targetMinutes: number;
  done: boolean;
  createdAt: string;
}

export interface MistakeEntry {
  id: string;
  subject: SubjectName;
  topic: string;
  questionText: string;
  yourAnswer: string;
  correctAnswer: string;
  explanation: string;
  source: "Auto (Test)" | "Manual";
  revised?: boolean;
}

export interface XpState {
  xp: number;
  streakDays: number;
  lastClaimDate: string | null;
  quizzesPlayed: number;
  focusMinutes: number;
}

const PLANNER_KEY = "aaditya_prime_planner";
const MANUAL_MISTAKES_KEY = "aaditya_prime_manual_mistakes";
const REVISED_MISTAKE_IDS_KEY = "aaditya_prime_revised_mistakes";
const XP_KEY = "aaditya_prime_xp_state";

function safeParse<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, val: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

const DEFAULT_TASKS: PlannerTask[] = [];

export function getPlannerTasks(): PlannerTask[] {
  return safeParse<PlannerTask[]>(PLANNER_KEY, DEFAULT_TASKS);
}

export function savePlannerTasks(tasks: PlannerTask[]): void {
  safeWrite(PLANNER_KEY, tasks);
}

export function getXpState(): XpState {
  return safeParse<XpState>(XP_KEY, {
    xp: 0,
    streakDays: 0,
    lastClaimDate: null,
    quizzesPlayed: 0,
    focusMinutes: 0,
  });
}

export function addXp(
  amount: number,
  meta?: { quizPlayed?: boolean; focusMinutes?: number }
): XpState {
  const current = getXpState();
  const today = new Date().toISOString().slice(0, 10);
  let streak = current.streakDays;

  if (current.lastClaimDate && current.lastClaimDate !== today) {
    const prev = new Date(current.lastClaimDate);
    const now = new Date(today);
    const diffDays = Math.round(
      (now.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) streak += 1;
    else if (diffDays > 1) streak = 1;
  }

  const next: XpState = {
    xp: current.xp + amount,
    streakDays: streak,
    lastClaimDate: current.lastClaimDate ?? today,
    quizzesPlayed: current.quizzesPlayed + (meta?.quizPlayed ? 1 : 0),
    focusMinutes: current.focusMinutes + (meta?.focusMinutes ?? 0),
  };
  safeWrite(XP_KEY, next);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("aaditya-xp-changed"));
  }
  return next;
}

export function claimDailyStreakXp(): { state: XpState; claimedNow: boolean } {
  const current = getXpState();
  const today = new Date().toISOString().slice(0, 10);
  if (current.lastClaimDate === today) {
    return { state: current, claimedNow: false };
  }

  let streak = 1;
  if (current.lastClaimDate) {
    const prev = new Date(current.lastClaimDate);
    const now = new Date(today);
    const diffDays = Math.round(
      (now.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
    );
    streak = diffDays === 1 ? current.streakDays + 1 : 1;
  }

  const next: XpState = {
    ...current,
    xp: current.xp + 50,
    streakDays: streak,
    lastClaimDate: today,
  };
  safeWrite(XP_KEY, next);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("aaditya-xp-changed"));
  }
  return { state: next, claimedNow: true };
}

export function getManualMistakes(): MistakeEntry[] {
  return safeParse<MistakeEntry[]>(MANUAL_MISTAKES_KEY, []);
}

export function addManualMistake(
  entry: Omit<MistakeEntry, "id" | "source">
): MistakeEntry[] {
  const existing = getManualMistakes();
  const item: MistakeEntry = {
    ...entry,
    id: `man-m-${Date.now()}`,
    source: "Manual",
    revised: false,
  };
  const updated = [item, ...existing];
  safeWrite(MANUAL_MISTAKES_KEY, updated);
  return updated;
}

export function deleteManualMistake(id: string): MistakeEntry[] {
  const updated = getManualMistakes().filter((m) => m.id !== id);
  safeWrite(MANUAL_MISTAKES_KEY, updated);
  return updated;
}

export function getRevisedMistakeIds(): string[] {
  return safeParse<string[]>(REVISED_MISTAKE_IDS_KEY, []);
}

export function toggleRevisedMistake(id: string): string[] {
  const existing = getRevisedMistakeIds();
  const next = existing.includes(id)
    ? existing.filter((x) => x !== id)
    : [...existing, id];
  safeWrite(REVISED_MISTAKE_IDS_KEY, next);
  return next;
}

export function getAllMistakesJournal(liveTests: MockTest[] = []): MistakeEntry[] {
  const attempts = loadAllLocalAttempts();
  const tests = liveTests;
  const revisedSet = new Set(getRevisedMistakeIds());

  const autoMistakes: MistakeEntry[] = [];
  const seenQuestionIds = new Set<string>();

  for (const att of attempts) {
    const test = tests.find((t) => t.id === att.testId);
    if (!test) continue;
    for (const q of test.questions) {
      const selected = att.responses[q.id];
      if (selected !== null && selected !== undefined && selected !== q.correctIndex) {
        if (seenQuestionIds.has(q.id)) continue;
        seenQuestionIds.add(q.id);
        autoMistakes.push({
          id: `auto-${q.id}`,
          subject: q.subject,
          topic: q.topic,
          questionText: q.text,
          yourAnswer: q.options[selected] ?? "—",
          correctAnswer: q.options[q.correctIndex],
          explanation: q.explanation,
          source: "Auto (Test)",
          revised: revisedSet.has(`auto-${q.id}`),
        });
      }
    }
  }

  const manual = getManualMistakes().map((m) => ({
    ...m,
    revised: revisedSet.has(m.id),
  }));

  return [...manual, ...autoMistakes];
}

export type ChapterStageKey = "theory" | "dpp" | "pyqs" | "rev1" | "rev2";

export interface ChapterStageProgress {
  chapter: string;
  subject: "Physics" | "Chemistry" | "Maths";
  stages: Record<ChapterStageKey, boolean>;
}

const CHAPTER_STAGES_KEY = "aaditya_prime_chapter_stages";

const DEFAULT_CHAPTER_STAGES: ChapterStageProgress[] = [
  {
    chapter: "Rotational Motion",
    subject: "Physics",
    stages: { theory: true, dpp: true, pyqs: false, rev1: false, rev2: false },
  },
  {
    chapter: "Electrostatics & Gauss Law",
    subject: "Physics",
    stages: { theory: true, dpp: true, pyqs: true, rev1: false, rev2: false },
  },
  {
    chapter: "Chemical Bonding & VSEPR",
    subject: "Chemistry",
    stages: { theory: true, dpp: false, pyqs: false, rev1: false, rev2: false },
  },
  {
    chapter: "Definite Integration",
    subject: "Maths",
    stages: { theory: true, dpp: true, pyqs: false, rev1: false, rev2: false },
  },
];

export function getChapterStages(): ChapterStageProgress[] {
  return safeParse<ChapterStageProgress[]>(
    CHAPTER_STAGES_KEY,
    DEFAULT_CHAPTER_STAGES
  );
}

export function toggleChapterStage(
  chapter: string,
  stage: ChapterStageKey
): ChapterStageProgress[] {
  const list = getChapterStages();
  const next = list.map((item) => {
    if (item.chapter !== chapter) return item;
    const nextVal = !item.stages[stage];
    if (nextVal) addXp(10);
    return {
      ...item,
      stages: { ...item.stages, [stage]: nextVal },
    };
  });
  safeWrite(CHAPTER_STAGES_KEY, next);
  return next;
}

