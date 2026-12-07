import fs from "fs/promises";
import os from "os";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  AdminNotice,
  CommunityPost,
  CouponRecord,
  DashboardStats,
  DbUser,
  MockTest,
  PaymentRecord,
  PricingPlan,
  PublicSiteData,
  SiteSettings,
  TestAttempt,
} from "@/types/test";

export interface PrimeDatabase {
  tests: MockTest[];
  users: DbUser[];
  attempts: TestAttempt[];
  payments: PaymentRecord[];
  plans: PricingPlan[];
  coupons: CouponRecord[];
  notices: AdminNotice[];
  settings: SiteSettings;
  communityPosts: CommunityPost[];
}

const DEFAULT_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    priceNumber: 0,
    price: "₹0",
    period: "Forever Free",
    description: "Shuruat karne ke liye complete free NTA CBT tests & notes.",
    features: [
      "All Free JEE Main + Advanced & NEET Mock Tests",
      "Real NTA CBT Exam Interface",
      "Instant Score, Rank & Subject Graph",
      "Chapter-wise Notes & Formula Sheets",
    ],
    ctaLabel: "Start Free",
  },
  {
    id: "pro",
    name: "Pro",
    priceNumber: 749,
    price: "₹749",
    period: "3 Months",
    description: "Focus tools, Mistakes Journal aur Mind Arena unlimited access.",
    features: [
      "Everything in Free Plan",
      "Unlimited Unique PYQ Concept Sets",
      "Smart Mistakes Journal & Revision Sync",
      "Focus Mode XP Boosters & Planner",
    ],
    ctaLabel: "Choose Pro",
  },
  {
    id: "test-series",
    name: "Test Series",
    priceNumber: 1299,
    price: "₹1299",
    period: "6 Months",
    badge: "POPULAR",
    description: "Full-length NTA Pattern Mock Tests with All India Rank.",
    features: [
      "Full JEE Main + Advanced & NEET NTA Mock Tests",
      "Part Syllabus + Full Syllabus Series",
      "Detailed Weak Chapter Heatmap",
      "Weekly Leaderboard Battles",
    ],
    ctaLabel: "Choose Test Series",
  },
  {
    id: "annual",
    name: "Annual",
    priceNumber: 2499,
    price: "₹2499",
    period: "12 Months",
    badge: "BEST VALUE",
    description: "Complete 1-year Prime pass: Tests + Books + PYQs + Analytics.",
    features: [
      "All Test Series + Pro Features Included",
      "Full 3-Book Notes Library Access",
      "Priority Mentorship & Exam Guidance",
      "Valid till JEE Main + Advanced & NEET Exam",
    ],
    ctaLabel: "Choose Annual",
  },
];

const DEFAULT_SETTINGS: SiteSettings = {
  brandName: "Aaditya Prime",
  logoLetter: "A",
  tagline: "Padho Prime. Jeeto Prime.",
  heroHeadline: "JEE 2026 - Aaditya Prime",
  heroSubheadline: "JEE + NEET, Sab Kuch Ek Hi Jagah.",
  announcementText: "",
};

function createEmptyDb(): PrimeDatabase {
  return {
    tests: [],
    users: [],
    attempts: [],
    payments: [],
    plans: DEFAULT_PLANS,
    coupons: [],
    notices: [],
    settings: DEFAULT_SETTINGS,
    communityPosts: [],
  };
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "prime-db.json");
const FALLBACK_DB_PATH = path.join(os.tmpdir(), "aaditya-prime-db.json");

let memoryDb: PrimeDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function getServerSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (
    !url ||
    !key ||
    url.includes("your-project-id") ||
    key.includes("your-supabase-anon-key")
  ) {
    return null;
  }
  return createClient(url, key);
}

export async function readDb(): Promise<PrimeDatabase> {
  if (memoryDb) return memoryDb;

  const tryReadFile = async (filePath: string) => {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as Partial<PrimeDatabase>;
    const base = createEmptyDb();
    return {
      tests: Array.isArray(parsed.tests) ? parsed.tests : base.tests,
      users: Array.isArray(parsed.users) ? parsed.users : base.users,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : base.attempts,
      payments: Array.isArray(parsed.payments) ? parsed.payments : base.payments,
      plans:
        Array.isArray(parsed.plans) && parsed.plans.length > 0
          ? parsed.plans
          : base.plans,
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : base.coupons,
      notices: Array.isArray(parsed.notices) ? parsed.notices : base.notices,
      settings: parsed.settings
        ? { ...base.settings, ...parsed.settings }
        : base.settings,
      communityPosts: Array.isArray(parsed.communityPosts)
        ? parsed.communityPosts
        : base.communityPosts,
    };
  };

  try {
    memoryDb = await tryReadFile(FALLBACK_DB_PATH).catch(() =>
      tryReadFile(DB_PATH)
    );
    return memoryDb;
  } catch {
    const empty = createEmptyDb();
    memoryDb = empty;
    await writeDb(empty);
    return empty;
  }
}

export async function writeDb(db: PrimeDatabase): Promise<void> {
  memoryDb = db;
  const run = async () => {
    const serialized = JSON.stringify(db, null, 2);
    try {
      await fs.mkdir(DB_DIR, { recursive: true });
      const tmpPath = `${DB_PATH}.tmp`;
      await fs.writeFile(tmpPath, serialized, "utf-8");
      await fs.rename(tmpPath, DB_PATH);
    } catch {
      try {
        await fs.writeFile(FALLBACK_DB_PATH, serialized, "utf-8");
      } catch {
        // Keep in-memory state if filesystem is strictly read-only
      }
    }
  };
  writeQueue = writeQueue.then(run, run);
  await writeQueue;
}

export async function mutateDb<T>(
  mutator: (db: PrimeDatabase) => Promise<T> | T
): Promise<T> {
  const db = await readDb();
  const result = await mutator(db);
  await writeDb(db);
  return result;
}

export async function syncAttemptToSupabase(
  attempt: TestAttempt
): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) return;
  try {
    await sb.from("test_attempts").upsert({
      id: attempt.id,
      test_id: attempt.testId,
      test_title: attempt.testTitle,
      exam: attempt.exam,
      user_name: attempt.userName ?? null,
      user_phone: attempt.userPhone ?? null,
      total_marks: attempt.totalMarks,
      max_marks: attempt.maxMarks,
      correct_count: attempt.correctCount,
      incorrect_count: attempt.incorrectCount,
      unattempted_count: attempt.unattemptedCount,
      accuracy: attempt.accuracy,
      estimated_rank: attempt.estimatedRank,
      percentile: attempt.percentile,
      time_taken_seconds: attempt.timeTakenSeconds,
      subject_breakdown: attempt.subjectBreakdown,
      responses: attempt.responses,
      submitted_at: attempt.submittedAt,
    });
  } catch {
    // ignore when Supabase tables are not created yet
  }
}

export async function syncTestToSupabase(test: MockTest): Promise<void> {
  const sb = getServerSupabase();
  if (!sb) return;
  try {
    await sb.from("mock_tests").upsert({
      id: test.id,
      title: test.title,
      subtitle: test.subtitle,
      exam: test.exam,
      paper_type: test.paperType ?? "Mock",
      pyq_level: test.pyqLevel ?? null,
      year_label: test.yearLabel ?? null,
      is_free: test.isFree,
      price: test.price ?? 0,
      is_active: test.isActive !== false,
      difficulty: test.difficulty,
      duration_seconds: test.durationSeconds,
      total_questions: test.totalQuestions,
      total_marks: test.totalMarks,
      marks_per_correct: test.marksPerCorrect,
      negative_marks: test.negativeMarks,
      subjects: test.subjects,
    });
  } catch {
    // ignore
  }
}

export function computeDashboardStats(db: PrimeDatabase): DashboardStats {
  const totalUsers = db.users.length;
  const totalAttempts = db.attempts.length;
  const totalRevenue = db.payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const proUsers = db.users.filter((u) => u.plan === "Pro").length;
  const activeTests = db.tests.filter((t) => t.isActive !== false).length;
  return {
    totalUsers,
    totalAttempts,
    totalRevenue,
    proUsers,
    activeTests,
  };
}

export function buildPublicSiteData(db: PrimeDatabase): PublicSiteData {
  const activeTests = db.tests.filter((t) => t.isActive !== false);
  return {
    settings: db.settings,
    plans: db.plans,
    notices: db.notices,
    activeTests,
    stats: computeDashboardStats(db),
  };
}

export function recomputeTestTotals(test: MockTest): MockTest {
  const normalizedQuestions = test.questions.map((q, idx) => ({
    ...q,
    questionNumber: idx + 1,
    marks: q.marks ?? test.marksPerCorrect,
  }));
  const subjects =
    normalizedQuestions.length > 0
      ? (Array.from(
          new Set([
            ...test.subjects,
            ...normalizedQuestions.map((q) => q.subject),
          ])
        ) as MockTest["subjects"])
      : test.subjects;
  const totalMarks = normalizedQuestions.reduce(
    (sum, q) => sum + (q.marks ?? test.marksPerCorrect),
    0
  );
  return {
    ...test,
    subjects,
    questions: normalizedQuestions,
    totalQuestions: normalizedQuestions.length,
    totalMarks,
    isFree: (test.price ?? 0) === 0,
  };
}
