import { getMarking } from "@/lib/marking";
import type {
  ChapterBreakdown,
  MockTest,
  QuestionState,
  SubjectBreakdown,
  SubjectName,
  TestAttempt,
} from "@/types/test";

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatDurationText(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins}m ${secs}s`;
  }
  return `${mins}m ${secs}s`;
}

export function calculateAttemptResult(
  test: MockTest,
  states: Record<string, QuestionState>,
  timeTakenSeconds: number
): TestAttempt {
  const marking = getMarking(test.exam); // Default JEE/NEET: +4/-1
  const defaultCorrect = test.marksPerCorrect || marking.correct;
  const wrongPenalty =
    typeof test.negativeMarks === "number" ? test.negativeMarks : marking.wrong;

  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let maxMarks = 0;
  let totalMarks = 0;

  const responses: Record<string, number | null> = {};
  const subjectStats = new Map<
    SubjectName,
    {
      totalQuestions: number;
      attempted: number;
      correct: number;
      incorrect: number;
      unattempted: number;
      marks: number;
      maxMarks: number;
    }
  >();

  for (const subject of test.subjects) {
    subjectStats.set(subject, {
      totalQuestions: 0,
      attempted: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      marks: 0,
      maxMarks: 0,
    });
  }

  for (const q of test.questions) {
    const selected = states[q.id]?.selectedOption ?? null;
    const qMarks = q.marks ?? defaultCorrect;
    responses[q.id] = selected;
    maxMarks += qMarks;

    const bucket = subjectStats.get(q.subject);
    if (bucket) {
      bucket.totalQuestions += 1;
      bucket.maxMarks += qMarks;
    }

    if (selected === null) {
      unattemptedCount += 1;
      if (bucket) bucket.unattempted += 1;
    } else if (selected === q.correctIndex) {
      correctCount += 1;
      totalMarks += qMarks;
      if (bucket) {
        bucket.attempted += 1;
        bucket.correct += 1;
        bucket.marks += qMarks;
      }
    } else {
      incorrectCount += 1;
      totalMarks -= wrongPenalty;
      if (bucket) {
        bucket.attempted += 1;
        bucket.incorrect += 1;
        bucket.marks -= wrongPenalty;
      }
    }
  }

  const attemptedTotal = correctCount + incorrectCount;
  const accuracy =
    attemptedTotal > 0
      ? Number(((correctCount / attemptedTotal) * 100).toFixed(1))
      : 0;

  const scoreRatio =
    maxMarks > 0 ? Math.max(0, totalMarks / maxMarks) : 0;

  // Derived percentile and estimated rank from score ratio
  const percentile = Number(
    Math.min(99.95, Math.max(12.4, 20 + scoreRatio * 79.8)).toFixed(2)
  );
  const totalCandidates = test.exam === "JEE" ? 1200000 : 2100000;
  const estimatedRank = Math.max(
    1,
    Math.round(((100 - percentile) / 100) * totalCandidates)
  );

  const subjectBreakdown: SubjectBreakdown[] = test.subjects.map((subject) => {
    const s = subjectStats.get(subject)!;
    const subAccuracy =
      s.attempted > 0 ? Number(((s.correct / s.attempted) * 100).toFixed(1)) : 0;
    return {
      subject,
      totalQuestions: s.totalQuestions,
      attempted: s.attempted,
      correct: s.correct,
      incorrect: s.incorrect,
      unattempted: s.unattempted,
      marks: s.marks,
      maxMarks: s.maxMarks,
      accuracy: subAccuracy,
    };
  });

  const attemptId = `att-${test.id}-${Date.now()}`;

  return {
    id: attemptId,
    testId: test.id,
    testTitle: test.title,
    exam: test.exam,
    submittedAt: new Date().toISOString(),
    timeTakenSeconds,
    durationSeconds: test.durationSeconds,
    totalQuestions: test.questions.length,
    totalMarks,
    maxMarks,
    correctCount,
    incorrectCount,
    unattemptedCount,
    accuracy,
    estimatedRank,
    percentile,
    subjectBreakdown,
    responses,
  };
}

/**
 * Chapter-wise (topic-wise) performance, derived from the saved responses.
 * Purane saved attempts pe bhi kaam karta hai (kuch extra store karne ki zaroorat nahi).
 */
export function computeChapterBreakdown(
  test: MockTest,
  responses: Record<string, number | null>
): ChapterBreakdown[] {
  const marking = getMarking(test.exam);
  const map = new Map<string, ChapterBreakdown>();

  for (const q of test.questions) {
    const key = `${q.subject}::${q.topic}`;
    let row = map.get(key);
    if (!row) {
      row = {
        subject: q.subject,
        chapter: q.topic,
        totalQuestions: 0,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
        marks: 0,
        maxMarks: 0,
        accuracy: 0,
        isWeak: false,
      };
      map.set(key, row);
    }

    const selected = responses[q.id] ?? null;
    const qMarks = q.marks ?? (test.marksPerCorrect || marking.correct);
    const wrongPenalty =
      typeof test.negativeMarks === "number"
        ? test.negativeMarks
        : marking.wrong;
    row.totalQuestions += 1;
    row.maxMarks += qMarks;
    if (selected === null) {
      row.unattempted += 1;
    } else if (selected === q.correctIndex) {
      row.correct += 1;
      row.marks += qMarks;
    } else {
      row.incorrect += 1;
      row.marks -= wrongPenalty;
    }
  }

  const rows = Array.from(map.values());
  for (const row of rows) {
    row.accuracy =
      row.totalQuestions > 0
        ? Number(((row.correct / row.totalQuestions) * 100).toFixed(1))
        : 0;
    row.isWeak = row.marks < row.maxMarks * 0.5;
  }
  return rows;
}

/**
 * Weak chapters, sabse weak pehle:
 * 1) kam marks %  2) zyada galat answers (negative marking)  3) zyada unattempted
 */
export function getWeakChapters(
  chapters: ChapterBreakdown[]
): ChapterBreakdown[] {
  return chapters
    .filter((c) => c.isWeak)
    .sort((a, b) => {
      const ra = a.maxMarks > 0 ? a.marks / a.maxMarks : 0;
      const rb = b.maxMarks > 0 ? b.marks / b.maxMarks : 0;
      if (ra !== rb) return ra - rb;
      if (a.incorrect !== b.incorrect) return b.incorrect - a.incorrect;
      return b.unattempted - a.unattempted;
    });
}
