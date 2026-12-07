import type { ExamType } from "@/types/test";

/**
 * Single source of truth for marking.
 * JEE  : +4 correct, -1 wrong, 0 unattempted
 * NEET : +4 correct, -1 wrong, 0 unattempted
 */
export interface MarkingScheme {
  correct: number;
  /** Positive number; it is SUBTRACTED for a wrong answer. */
  wrong: number;
}

export const MARKING_SCHEME: Record<ExamType, MarkingScheme> = {
  JEE: { correct: 4, wrong: 1 },
  NEET: { correct: 4, wrong: 1 },
};

export function getMarking(exam: ExamType): MarkingScheme {
  return MARKING_SCHEME[exam];
}

/** Marks for one response. `selected === null` means unattempted. */
export function scoreResponse(
  exam: ExamType,
  selected: number | null,
  correctIndex: number
): number {
  const m = getMarking(exam);
  if (selected === null) return 0;
  return selected === correctIndex ? m.correct : -m.wrong;
}
