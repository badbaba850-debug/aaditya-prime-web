"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  LayoutGrid,
  Send,
  X,
} from "lucide-react";
import { calculateAttemptResult, formatTimer } from "@/lib/examUtils";
import { getMarking } from "@/lib/marking";
import { persistAttempt } from "@/lib/supabase";
import type { MockTest, QuestionState, SubjectName } from "@/types/test";

interface CbtExamClientProps {
  test: MockTest;
}

export function CbtExamClient({ test }: CbtExamClientProps) {
  const router = useRouter();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(test.durationSeconds);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [showSubmitWarning, setShowSubmitWarning] = useState(false);
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const marking = getMarking(test.exam);

  // Timer ko wall-clock deadline se chalate hain: background tab / phone lock
  // me bhi time sahi rehta hai aur 0 par auto submit pakka hota hai.
  const deadlineRef = useRef<number>(Date.now() + test.durationSeconds * 1000);
  const submittedRef = useRef(false);

  const [questionStates, setQuestionStates] = useState<
    Record<string, QuestionState>
  >(() => {
    const initial: Record<string, QuestionState> = {};
    test.questions.forEach((q, idx) => {
      initial[q.id] = {
        selectedOption: null,
        status: idx === 0 ? "not_answered" : "not_visited",
      };
    });
    return initial;
  });

  const statesRef = useRef(questionStates);
  statesRef.current = questionStates;

  const currentQuestion = test.questions[currentIndex];
  const currentState = questionStates[currentQuestion.id];
  const activeSubject = currentQuestion.subject;

  const markVisitedIfNeeded = useCallback((questionId: string) => {
    setQuestionStates((prev) => {
      const existing = prev[questionId];
      if (!existing || existing.status !== "not_visited") return prev;
      return {
        ...prev,
        [questionId]: { ...existing, status: "not_answered" },
      };
    });
  }, []);

  const goToQuestion = useCallback(
    (index: number) => {
      if (index < 0 || index >= test.questions.length) return;
      const target = test.questions[index];
      markVisitedIfNeeded(target.id);
      setCurrentIndex(index);
      setPaletteOpen(false);
    },
    [markVisitedIfNeeded, test.questions]
  );

  const switchSubject = (subject: SubjectName) => {
    const firstIndex = test.questions.findIndex((q) => q.subject === subject);
    if (firstIndex !== -1) {
      goToQuestion(firstIndex);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    const qId = currentQuestion.id;
    setQuestionStates((prev) => {
      const curr = prev[qId];
      const isMarked =
        curr.status === "marked_review" || curr.status === "answered_marked";
      return {
        ...prev,
        [qId]: {
          selectedOption: optionIndex,
          status: isMarked ? "answered_marked" : "answered",
        },
      };
    });
  };

  const handleSaveAndNext = () => {
    const qId = currentQuestion.id;
    setQuestionStates((prev) => {
      const curr = prev[qId];
      return {
        ...prev,
        [qId]: {
          ...curr,
          status: curr.selectedOption !== null ? "answered" : "not_answered",
        },
      };
    });
    if (currentIndex < test.questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  const handleClearResponse = () => {
    const qId = currentQuestion.id;
    setQuestionStates((prev) => ({
      ...prev,
      [qId]: {
        selectedOption: null,
        status: "not_answered",
      },
    }));
  };

  const handleMarkForReview = () => {
    const qId = currentQuestion.id;
    setQuestionStates((prev) => {
      const curr = prev[qId];
      return {
        ...prev,
        [qId]: {
          ...curr,
          status:
            curr.selectedOption !== null ? "answered_marked" : "marked_review",
        },
      };
    });
    if (currentIndex < test.questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  const finalizeSubmit = useCallback(
    async (reason: "manual" | "auto" = "manual") => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setIsSubmitting(true);
      setShowSubmitWarning(false);
      setShowExitWarning(false);
      setPaletteOpen(false);

      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000)
      );
      const timeTaken =
        reason === "auto"
          ? test.durationSeconds
          : Math.min(
              test.durationSeconds,
              Math.max(1, test.durationSeconds - remaining)
            );

      const attempt = calculateAttemptResult(
        test,
        statesRef.current,
        timeTaken
      );
      try {
        await persistAttempt(attempt);
      } catch {
        // storage / network fail ho to bhi result page pe jaana hai
      }
      router.push(`/result/${attempt.id}`);
    },
    [router, test]
  );

  const handleConfirmExit = () => {
    setShowExitWarning(false);
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/tests");
    }
  };

  // Countdown timer (deadline based) + Time 0 => Auto Submit
  useEffect(() => {
    const tick = () => {
      if (submittedRef.current) return;
      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        setTimeUp(true);
        void finalizeSubmit("auto");
      }
    };

    const interval = setInterval(tick, 500);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    tick();

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [finalizeSubmit]);

  const counts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let review = 0;
    let notVisited = 0;

    for (const q of test.questions) {
      const st = questionStates[q.id]?.status ?? "not_visited";
      if (st === "answered") answered += 1;
      else if (st === "not_answered") notAnswered += 1;
      else if (st === "marked_review" || st === "answered_marked") review += 1;
      else notVisited += 1;
    }

    return { answered, notAnswered, review, notVisited };
  }, [questionStates, test.questions]);

  const subjectQuestions = useMemo(
    () =>
      test.questions
        .map((q, idx) => ({ q, idx }))
        .filter((item) => item.q.subject === activeSubject),
    [activeSubject, test.questions]
  );

  // Black = Answered, Red = Not Answered, Purple = Review, White = Not Visited (NO GREEN)
  const getPaletteButtonClass = (qId: string, isCurrent: boolean) => {
    const st = questionStates[qId]?.status ?? "not_visited";
    const ring = isCurrent
      ? "ring-2 ring-[#D92D20] ring-offset-2"
      : "hover:opacity-90";

    if (st === "answered") {
      return `bg-[#0A0A0A] text-white border-[#111111] ${ring}`;
    }
    if (st === "not_answered") {
      return `bg-[#D92D20] text-white border-[#B91C1C] ${ring}`;
    }
    if (st === "marked_review" || st === "answered_marked") {
      return `bg-purple-700 text-white border-purple-800 ${ring}`;
    }
    return `bg-white text-[#111111] border-[#111111] ${ring}`;
  };

  const renderPaletteContent = () => (
    <div className="flex h-full flex-col">
      {/* Palette Header */}
      <div className="border-b border-[#111111] px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-[#D92D20]">
            Question Palette
          </h2>
          <span className="rounded-md bg-[#0A0A0A] px-2 py-0.5 text-xs font-bold text-white">
            {activeSubject}
          </span>
        </div>

        {/* Status Legend */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold text-[#111111]">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0A0A0A] text-[11px] font-bold text-white">
              {counts.answered}
            </span>
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#D92D20] text-[11px] font-bold text-white">
              {counts.notAnswered}
            </span>
            <span>Not Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-purple-700 text-[11px] font-bold text-white">
              {counts.review}
            </span>
            <span>Review</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#111111] bg-white text-[11px] font-bold text-[#111111]">
              {counts.notVisited}
            </span>
            <span>Not Visited</span>
          </div>
        </div>
      </div>

      {/* Numbered Grid for Active Subject */}
      <div className="flex-1 overflow-y-auto p-4">
        <p className="mb-3 text-xs font-extrabold tracking-wide text-[#111111] uppercase">
          {activeSubject} Questions ({subjectQuestions.length})
        </p>
        <div className="grid grid-cols-5 gap-2.5">
          {subjectQuestions.map(({ q, idx }) => {
            const st = questionStates[q.id]?.status;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToQuestion(idx)}
                className={`relative flex h-10 w-full items-center justify-center rounded-lg border text-sm font-extrabold transition ${getPaletteButtonClass(
                  q.id,
                  isCurrent
                )}`}
              >
                {q.questionNumber}
                {st === "answered_marked" && (
                  <span
                    className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-[#D92D20]"
                    title="Answered & Marked for Review"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Quick All-Subject Summary */}
        <div className="mt-6 rounded-xl border border-[#111111] bg-[#FAF7F2] p-3">
          <p className="text-xs font-extrabold text-[#111111]">
            Jump to Subject Section
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {test.subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => switchSubject(sub)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  sub === activeSubject
                    ? "bg-[#D92D20] text-white"
                    : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Palette Submit Button */}
      <div className="border-t border-[#111111] p-4">
        <button
          type="button"
          onClick={() => {
            setPaletteOpen(false);
            setShowSubmitWarning(true);
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D92D20] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C]"
        >
          <Send className="h-4 w-4" />
          Submit Test
        </button>
      </div>
    </div>
  );

  const optionLabels = ["A", "B", "C", "D"] as const;
  const isLowTime = secondsLeft <= 300;

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* Top NTA CBT Bar */}
      <header className="sticky top-0 z-30 border-b border-[#111111] bg-white text-[#111111]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          {/* Back Button + Logo (click opens Home) + Test Title */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowExitWarning(true)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#111111] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#111111] transition hover:bg-[#FAF7F2] sm:px-3"
            >
              <ArrowLeft className="h-4 w-4 text-[#D92D20]" />
              <span>Back</span>
            </button>

            <Link
              href="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#111111] bg-[#D92D20] text-base font-black text-white"
              title="Go to Home Page"
            >
              A
            </Link>

            <div className="min-w-0">
              <p className="truncate text-sm font-black text-[#D92D20] sm:text-base">
                {test.title}
              </p>
              <p className="hidden text-[11px] font-semibold text-[#111111] sm:block">
                Aaditya Prime • Real NTA CBT Interface
              </p>
            </div>
          </div>

          {/* Timer + Palette Toggle + Submit */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-extrabold sm:px-4 sm:py-2 sm:text-base ${
                isLowTime
                  ? "border-[#D92D20] bg-[#D92D20] text-white"
                  : "border-[#111111] bg-white text-[#111111]"
              }`}
              aria-label="Time Remaining"
            >
              <Clock
                className={`h-4 w-4 shrink-0 ${
                  isLowTime ? "text-white" : "text-[#D92D20]"
                }`}
              />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#111111] bg-white px-3 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#FAF7F2] lg:hidden"
            >
              <LayoutGrid className="h-4 w-4 text-[#D92D20]" />
              <span>
                {currentIndex + 1}/{test.totalQuestions}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowSubmitWarning(true)}
              className="hidden items-center gap-1.5 rounded-xl bg-[#D92D20] px-4 py-2 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C] sm:inline-flex"
            >
              Submit
            </button>
          </div>
        </div>

        {/* Subject Tabs Row */}
        <div className="border-t border-[#111111] bg-[#FAF7F2]">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-3 py-2 sm:px-6">
            <span className="hidden text-xs font-bold text-[#111111] sm:inline">
              Subjects:
            </span>
            {test.subjects.map((subject) => {
              const isActive = subject === activeSubject;
              const subAnsweredCount = test.questions.filter(
                (q) =>
                  q.subject === subject &&
                  (questionStates[q.id]?.status === "answered" ||
                    questionStates[q.id]?.status === "answered_marked")
              ).length;
              const subTotal = test.questions.filter(
                (q) => q.subject === subject
              ).length;

              return (
                <button
                  key={subject}
                  type="button"
                  onClick={() => switchSubject(subject)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-extrabold transition sm:text-sm ${
                    isActive
                      ? "bg-[#D92D20] text-white shadow-sm"
                      : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <span>{subject}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "border border-[#111111] bg-[#FAF7F2] text-[#111111]"
                    }`}
                  >
                    {subAnsweredCount}/{subTotal}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main CBT Split Workspace */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 p-3 pb-28 sm:p-6 lg:grid-cols-12 lg:pb-6">
        {/* Left/Center Question Area */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white shadow-md shadow-black/5 lg:col-span-8 xl:col-span-9">
          <div>
            {/* Question Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white sm:text-sm">
                  Question {currentQuestion.questionNumber} of{" "}
                  {test.totalQuestions}
                </span>
                <span className="rounded-lg border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 text-xs font-bold text-[#111111]">
                  {currentQuestion.topic}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-white">
                  +{marking.correct} Correct
                </span>
                <span className="rounded-md border border-[#D92D20] bg-red-50 px-2.5 py-1 text-[#D92D20]">
                  -{marking.wrong} Wrong
                </span>
              </div>
            </div>

            {/* Question Body */}
            <div className="p-4 sm:p-6">
              <p className="text-base leading-relaxed font-bold text-[#111111] sm:text-lg">
                {currentQuestion.text}
              </p>

              {/* 4 Options */}
              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((optionText, optIdx) => {
                  const isSelected = currentState?.selectedOption === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(optIdx)}
                      className={`flex w-full items-center gap-3.5 rounded-xl border-2 p-3.5 text-left transition sm:p-4 ${
                        isSelected
                          ? "border-[#D92D20] bg-red-50 shadow-sm"
                          : "border-[#111111] bg-white hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${
                          isSelected
                            ? "bg-[#D92D20] text-white"
                            : "border border-[#111111] bg-[#FAF7F2] text-[#111111]"
                        }`}
                      >
                        {optionLabels[optIdx]}
                      </span>
                      <span
                        className={`flex-1 text-sm sm:text-base ${
                          isSelected
                            ? "font-bold text-[#111111]"
                            : "font-medium text-[#111111]"
                        }`}
                      >
                        {optionText}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#D92D20]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Desktop Action Footer Buttons */}
          <div className="hidden flex-wrap items-center justify-between gap-3 border-t border-[#111111] bg-[#FAF7F2] px-6 py-4 lg:flex">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleClearResponse}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#111111] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#FAF7F2]"
              >
                <Eraser className="h-4 w-4 text-[#111111]" />
                Clear Response
              </button>

              <button
                type="button"
                onClick={handleMarkForReview}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-700 bg-purple-50 px-4 py-2.5 text-sm font-bold text-purple-800 transition hover:bg-purple-100"
              >
                <Bookmark className="h-4 w-4" />
                Mark for Review
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goToQuestion(currentIndex - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#111111] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>

              <button
                type="button"
                onClick={handleSaveAndNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D92D20] px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C]"
              >
                <span>
                  {currentIndex === test.questions.length - 1
                    ? "Save"
                    : "Save & Next"}
                </span>
                {currentIndex < test.questions.length - 1 && (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Side Question Palette (Desktop) */}
        <aside className="hidden overflow-hidden rounded-2xl border border-[#111111] bg-white shadow-md shadow-black/5 lg:col-span-4 lg:block xl:col-span-3">
          {renderPaletteContent()}
        </aside>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#111111] bg-white px-3 py-2.5 shadow-lg lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClearResponse}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#111111] bg-white px-2.5 py-2 text-xs font-bold text-[#111111]"
            title="Clear Response"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={handleMarkForReview}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-purple-700 bg-purple-50 px-2.5 py-2 text-xs font-bold text-purple-800"
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>Review</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAndNext}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#D92D20] px-3 py-2 text-xs font-extrabold text-white"
          >
            <span>Save &amp; Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowSubmitWarning(true)}
            className="inline-flex items-center justify-center rounded-lg bg-[#0A0A0A] px-3 py-2 text-xs font-extrabold text-white"
          >
            Submit
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Question Palette Drawer */}
      {paletteOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs lg:hidden">
          <div className="flex h-full w-80 max-w-[90vw] flex-col border-l border-[#111111] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#111111] px-4 py-3">
              <span className="text-sm font-black text-[#D92D20]">
                All Questions
              </span>
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="rounded-lg p-1.5 text-[#111111] hover:bg-[#FAF7F2]"
                aria-label="Close Palette"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderPaletteContent()}
            </div>
          </div>
        </div>
      )}

      {/* Time Up: Auto Submit Overlay */}
      {timeUp && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="time-up-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#111111] bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-[#D92D20]">
              <Clock className="h-6 w-6" />
            </div>
            <h2
              id="time-up-title"
              className="mt-3 text-lg font-black text-[#D92D20]"
            >
              Time Up! 0:00:00
            </h2>
            <p className="mt-1 text-sm text-[#111111]">
              Aapka test automatically submit ho raha hai. Result page khul
              raha hai...
            </p>
          </div>
        </div>
      )}

      {/* Back Button Exit Confirmation Popup */}
      {showExitWarning && !timeUp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-warning-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#111111] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-[#D92D20]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h2
                  id="exit-warning-title"
                  className="text-lg font-black text-[#D92D20]"
                >
                  Test chhodna hai?
                </h2>
                <p className="mt-1 text-sm font-medium text-[#111111]">
                  Test chhodna hai? Progress Save nahi hoga
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitWarning(false)}
                className="rounded-xl border border-[#111111] bg-white px-5 py-2.5 text-sm font-extrabold text-[#111111] transition hover:bg-[#FAF7F2]"
              >
                No
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="rounded-xl bg-[#D92D20] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C]"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Warning Modal */}
      {showSubmitWarning && !timeUp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-warning-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#111111] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-[#D92D20]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h2
                  id="submit-warning-title"
                  className="text-lg font-black text-[#D92D20]"
                >
                  Warning: Submit Test?
                </h2>
                <p className="mt-1 text-sm text-[#111111]">
                  Kya aap sure hain ki aap{" "}
                  <span className="font-bold text-[#111111]">{test.title}</span>{" "}
                  submit karna chahte hain? Submit karne ke baad aap answers
                  change nahi kar paayenge.
                </p>
              </div>
            </div>

            {/* Attempt Summary */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-xl border border-[#111111] bg-[#FAF7F2] p-3.5 text-xs font-bold">
              <div className="flex items-center justify-between rounded-lg border border-[#111111] bg-white px-3 py-2">
                <span className="text-[#111111]">Answered (Black)</span>
                <span className="text-sm text-[#111111]">{counts.answered}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#D92D20] bg-white px-3 py-2">
                <span className="text-[#D92D20]">Not Answered (Red)</span>
                <span className="text-sm text-[#D92D20]">
                  {counts.notAnswered}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-purple-700 bg-white px-3 py-2">
                <span className="text-purple-700">Review (Purple)</span>
                <span className="text-sm text-purple-800">{counts.review}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#111111] bg-white px-3 py-2">
                <span className="text-[#111111]">Not Visited</span>
                <span className="text-sm text-[#111111]">{counts.notVisited}</span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg border border-[#111111] bg-[#FAF7F2] px-3.5 py-2 text-xs font-bold text-[#111111]">
              <span>Remaining Time</span>
              <span className="font-mono text-sm text-[#D92D20]">
                {formatTimer(secondsLeft)}
              </span>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowSubmitWarning(false)}
                disabled={isSubmitting}
                className="rounded-xl border border-[#111111] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#FAF7F2]"
              >
                Wapas Test Par Jao
              </button>
              <button
                type="button"
                onClick={() => void finalizeSubmit("manual")}
                disabled={isSubmitting}
                className="rounded-xl bg-[#D92D20] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Yes, Submit Final Test"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
