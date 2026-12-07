"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Brain,
  CheckCircle2,
  Clock,
  MinusCircle,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  computeChapterBreakdown,
  formatDurationText,
  getWeakChapters,
} from "@/lib/examUtils";
import { getMarking } from "@/lib/marking";
import {
  fetchAttemptFromServer,
  fetchUserAttemptsFromServer,
  loadAllLocalAttempts,
  loadLocalAttempt,
} from "@/lib/supabase";
import type { MockTest, TestAttempt } from "@/types/test";

interface ResultViewClientProps {
  attemptId?: string;
}

type ReviewFilter = "ALL" | "CORRECT" | "INCORRECT" | "UNATTEMPTED";

export function ResultViewClient({ attemptId }: ResultViewClientProps) {
  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [test, setTest] = useState<MockTest | null>(null);
  const [allAttempts, setAllAttempts] = useState<TestAttempt[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("ALL");
  const [subjectFilter, setSubjectFilter] = useState<string>("ALL");

  useEffect(() => {
    let active = true;
    const load = async () => {
      const localHistory = loadAllLocalAttempts();
      const serverHistory = await fetchUserAttemptsFromServer();
      const mergedHistory =
        serverHistory.length > 0 ? serverHistory : localHistory;
      if (!active) return;
      setAllAttempts(mergedHistory);

      const targetId = attemptId ?? mergedHistory[0]?.id;
      if (targetId) {
        const srv = await fetchAttemptFromServer(targetId);
        if (!active) return;
        const foundAttempt =
          srv.attempt ?? loadLocalAttempt(targetId) ?? mergedHistory[0] ?? null;
        setAttempt(foundAttempt);
        setTest(srv.test);
      } else {
        setAttempt(null);
        setTest(null);
      }
      setLoaded(true);
    };
    void load();
    return () => {
      active = false;
    };
  }, [attemptId]);

  const chapterBreakdown = useMemo(
    () =>
      attempt && test ? computeChapterBreakdown(test, attempt.responses) : [],
    [attempt, test]
  );
  const weakChapters = useMemo(
    () => getWeakChapters(chapterBreakdown),
    [chapterBreakdown]
  );

  if (!loaded) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm font-semibold text-[#111111]">
        Loading Scorecard...
      </div>
    );
  }

  if (!attempt || !test) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-[#111111] bg-white p-8 text-center shadow-md shadow-black/5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0A0A0A] text-[#D92D20]">
            <Trophy className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-black text-[#D92D20] sm:text-3xl">
            Abhi Koi Test Attempt Nahi Mila
          </h1>
          <p className="mt-2 text-sm text-[#111111] sm:text-base">
            Apna pehla Free JEE Main + Advanced &amp; NEET Mock Test do aur
            turant apna Total Marks, Estimated Rank aur Test IQ Report dekho!
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#B91C1C]"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <Link
              href="/tests"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#B91C1C]"
            >
              <ArrowLeft className="h-4 w-4" />
              All Tests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const optionLabels = ["A", "B", "C", "D"] as const;
  const marking = getMarking(test.exam);

  const filteredQuestions = test.questions.filter((q) => {
    if (subjectFilter !== "ALL" && q.subject !== subjectFilter) return false;
    const selected = attempt.responses[q.id] ?? null;
    if (reviewFilter === "CORRECT") return selected === q.correctIndex;
    if (reviewFilter === "INCORRECT")
      return selected !== null && selected !== q.correctIndex;
    if (reviewFilter === "UNATTEMPTED") return selected === null;
    return true;
  });

  const maxSubjectMarks = Math.max(
    1,
    ...attempt.subjectBreakdown.map((s) => s.maxMarks)
  );

  // Test IQ Report metrics (original Aaditya Prime formula)
  const attemptedQs = attempt.correctCount + attempt.incorrectCount;
  const accuracyIq = Math.round(attempt.accuracy);
  const avgSecPerAttempt =
    attemptedQs > 0 ? Math.round(attempt.timeTakenSeconds / attemptedQs) : 0;
  const speedIq =
    attemptedQs === 0
      ? 50
      : Math.max(40, Math.min(100, Math.round(115 - avgSecPerAttempt * 0.45)));
  const negMarksLost = attempt.incorrectCount * marking.wrong;
  const selectionIq = Math.max(
    35,
    Math.min(100, Math.round(100 - (negMarksLost / Math.max(1, attempt.maxMarks)) * 120))
  );
  const subjectRatios = attempt.subjectBreakdown.map((s) =>
    s.maxMarks > 0 ? Math.max(0, s.marks / s.maxMarks) : 0
  );
  const spread =
    subjectRatios.length > 1
      ? Math.max(...subjectRatios) - Math.min(...subjectRatios)
      : 0;
  const balanceIq = Math.max(45, Math.round((1 - spread * 0.7) * 100));
  const overallTestIq = Math.round(
    75 + (accuracyIq * 0.35 + speedIq * 0.25 + selectionIq * 0.25 + balanceIq * 0.15) * 0.85
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* 2 Required Buttons: [ < Home ] [ < All Tests ] */}
      <div className="mb-5 flex flex-wrap items-center justify-end gap-2.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>
        <Link
          href="/tests"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          All Tests
        </Link>
      </div>

      {/* Top Scorecard Banner (Black Background + Red Bold Heading) */}
      <div className="overflow-hidden rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
              Aaditya Prime Official Scorecard
            </div>
            <h1 className="mt-3 text-2xl font-black text-[#D92D20] sm:text-3xl">
              {attempt.testTitle} — Result
            </h1>
            <p className="mt-1 text-sm text-white">
              Padho Prime. Jeeto Prime. • Submitted on{" "}
              {new Date(attempt.submittedAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/exam/${test.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Test
            </Link>
            <Link
              href="/tests"
              className="inline-flex items-center gap-2 rounded-xl border border-white bg-white px-4 py-2.5 text-sm font-extrabold text-[#111111] transition hover:bg-[#FAF7F2]"
            >
              More Free Tests
            </Link>
          </div>
        </div>

        {/* 4 Key KPI Cards: Total Marks, Estimated Rank, Accuracy, Time Taken */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#111111] bg-white p-4 text-[#111111]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#111111] uppercase">
              <Award className="h-4 w-4 text-[#D92D20]" />
              Total Marks
            </div>
            <p className="mt-2 text-2xl font-black text-[#111111] sm:text-3xl">
              {attempt.totalMarks}{" "}
              <span className="text-base font-semibold text-[#111111]">
                / {attempt.maxMarks}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-[#111111] bg-white p-4 text-[#111111]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#111111] uppercase">
              <Trophy className="h-4 w-4 text-[#D92D20]" />
              Estimated Rank
            </div>
            <p className="mt-2 text-2xl font-black text-[#111111] sm:text-3xl">
              #{attempt.estimatedRank.toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#D92D20]">
              {attempt.percentile}%ile (Estimated AIR)
            </p>
          </div>

          <div className="rounded-xl border border-[#111111] bg-white p-4 text-[#111111]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#111111] uppercase">
              <Target className="h-4 w-4 text-[#D92D20]" />
              Accuracy
            </div>
            <p className="mt-2 text-2xl font-black text-[#111111] sm:text-3xl">
              {attempt.accuracy}%
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#111111]">
              {attempt.correctCount} Correct • {attempt.incorrectCount} Wrong
            </p>
          </div>

          <div className="rounded-xl border border-[#111111] bg-white p-4 text-[#111111]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#111111] uppercase">
              <Clock className="h-4 w-4 text-[#D92D20]" />
              Time Taken
            </div>
            <p className="mt-2 text-2xl font-black text-[#111111] sm:text-3xl">
              {formatDurationText(attempt.timeTakenSeconds)}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#111111]">
              Out of 3h 00m 00s
            </p>
          </div>
        </div>
      </div>

      {/* Attempt Summary + Subject-wise Graph */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Subject-wise Graph Card */}
        <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-black text-[#D92D20] sm:text-xl">
                <BarChart3 className="h-5 w-5 text-[#D92D20]" />
                Subject-wise Performance Graph
              </h2>
              <p className="text-xs text-[#111111] sm:text-sm">
                Marks scored vs Maximum Marks aur Correct/Incorrect breakdown
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                <span className="h-3 w-3 rounded bg-[#D92D20]" /> Scored Marks
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                <span className="h-3 w-3 rounded bg-[#0A0A0A]" /> Accuracy %
              </span>
            </div>
          </div>

          {/* Visual Bar Graph */}
          <div className="mt-6 space-y-5">
            {attempt.subjectBreakdown.map((sub) => {
              const positiveMarks = Math.max(0, sub.marks);
              const scorePct = Math.round(
                (positiveMarks / maxSubjectMarks) * 100
              );
              return (
                <div
                  key={sub.subject}
                  className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-black text-[#111111] sm:text-base">
                      {sub.subject}
                    </span>
                    <div className="flex items-center gap-3 text-xs font-bold sm:text-sm">
                      <span className="text-[#D92D20]">
                        {sub.marks} / {sub.maxMarks} Marks
                      </span>
                      <span className="rounded-md bg-[#0A0A0A] px-2 py-0.5 text-xs font-extrabold text-white">
                        {sub.accuracy}% Acc
                      </span>
                    </div>
                  </div>

                  {/* Dual Bar Chart: Score Bar (Red) & Accuracy Bar (Black) */}
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="w-16 text-[11px] font-bold text-[#111111]">
                        Marks
                      </span>
                      <div className="h-4 flex-1 overflow-hidden rounded-full border border-[#111111] bg-white">
                        <div
                          className="h-full rounded-full bg-[#D92D20] transition-all duration-500"
                          style={{ width: `${Math.max(4, scorePct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="w-16 text-[11px] font-bold text-[#111111]">
                        Accuracy
                      </span>
                      <div className="h-3 flex-1 overflow-hidden rounded-full border border-[#111111] bg-white">
                        <div
                          className="h-full rounded-full bg-[#0A0A0A] transition-all duration-500"
                          style={{ width: `${Math.max(4, sub.accuracy)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold">
                    <span className="text-[#111111]">
                      +{sub.correct * marking.correct} −{" "}
                      {sub.incorrect * marking.wrong} = {sub.marks} Marks
                    </span>
                    <span className="text-[#111111]">
                      ✓ {sub.correct} Correct
                    </span>
                    <span className="text-[#D92D20]">
                      ✗ {sub.incorrect} Incorrect
                    </span>
                    <span className="text-[#111111]">
                      • {sub.unattempted} Unattempted
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Breakdown & Recent Attempts */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
            <h2 className="text-lg font-black text-[#D92D20]">
              Question Breakdown
            </h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-[#111111] bg-[#0A0A0A] px-4 py-3 text-white">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <CheckCircle2 className="h-4 w-4 text-white" />
                  Correct (+{marking.correct})
                </span>
                <span className="text-lg font-black">{attempt.correctCount}</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#D92D20] bg-red-50 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-bold text-[#D92D20]">
                  <XCircle className="h-4 w-4 text-[#D92D20]" />
                  Incorrect (-{marking.wrong})
                </span>
                <span className="text-lg font-black text-[#D92D20]">
                  {attempt.incorrectCount}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#111111] bg-[#FAF7F2] px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                  <MinusCircle className="h-4 w-4 text-[#111111]" />
                  Unattempted (0)
                </span>
                <span className="text-lg font-black text-[#111111]">
                  {attempt.unattemptedCount}
                </span>
              </div>
            </div>
          </div>

          {allAttempts.length > 1 && (
            <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
              <h2 className="text-base font-black text-[#D92D20]">
                Recent Test Attempts
              </h2>
              <div className="mt-3 space-y-2">
                {allAttempts.slice(0, 4).map((item) => (
                  <Link
                    key={item.id}
                    href={`/result/${item.id}`}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition ${
                      item.id === attempt.id
                        ? "border-[#D92D20] bg-red-50 font-extrabold text-[#D92D20]"
                        : "border-[#111111] font-bold text-[#111111] hover:bg-[#FAF7F2]"
                    }`}
                  >
                    <span className="truncate pr-2">{item.testTitle}</span>
                    <span className="shrink-0 font-black">
                      {item.totalMarks}/{item.maxMarks}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Test IQ Report */}
      <section className="mt-8 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#111111] pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black text-[#D92D20] sm:text-xl">
              <Brain className="h-5 w-5 text-[#D92D20]" />
              Aaditya Prime — Test IQ Report
            </h2>
            <p className="text-xs text-[#111111] sm:text-sm">
              Aapki exam temperament, speed, accuracy aur negative-marking control
              ka complete breakdown.
            </p>
          </div>
          <div className="rounded-xl bg-[#0A0A0A] px-5 py-2.5 text-center text-white">
            <p className="text-[10px] font-bold tracking-wider text-white uppercase">
              Test IQ Score
            </p>
            <p className="text-2xl font-black text-[#D92D20]">
              {overallTestIq}{" "}
              <span className="text-xs font-bold text-white">/ 160</span>
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Accuracy IQ",
              val: `${accuracyIq}%`,
              desc: `${attempt.correctCount} right out of ${attemptedQs} attempted`,
            },
            {
              label: "Speed IQ",
              val: `${speedIq}/100`,
              desc:
                attemptedQs > 0
                  ? `~${avgSecPerAttempt}s per attempted question`
                  : "Attempt questions to measure pace",
            },
            {
              label: "Selection IQ",
              val: `${selectionIq}/100`,
              desc: `Lost ${negMarksLost} marks in negative marking`,
            },
            {
              label: "Subject Balance IQ",
              val: `${balanceIq}/100`,
              desc: "Consistency across Physics, Chem & Maths/Bio",
            },
          ].map((pillar) => (
            <div
              key={pillar.label}
              className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-4"
            >
              <p className="text-xs font-extrabold text-[#111111] uppercase">
                {pillar.label}
              </p>
              <p className="mt-1.5 text-2xl font-black text-[#111111]">
                {pillar.val}
              </p>
              <p className="mt-1 text-xs font-medium text-[#111111]">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-[#D92D20] bg-red-50 px-4 py-3 text-xs font-bold text-[#111111] sm:text-sm">
          <span className="font-black text-[#D92D20]">Test IQ Verdict: </span>
          {negMarksLost >= 4
            ? `Aapne ${negMarksLost} marks negative marking mein khoye hain — 100% sure na hone par guesswork skip karo, score turant +${negMarksLost} badhega.`
            : attempt.accuracy >= 80
              ? "Zabardast exam temperament! Accuracy strong hai — ab speed aur attempt count badha kar Top 1% target karo."
              : "Weak Chapters card ke topics revise karo aur next mock mein time management par focus karo."}
        </div>
      </section>

      {/* Weak Chapters */}
      <section className="mt-8 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black text-[#D92D20] sm:text-xl">
              <Target className="h-5 w-5 text-[#D92D20]" />
              Weak Chapters — Inpe Dhyaan Do
            </h2>
            <p className="text-xs text-[#111111] sm:text-sm">
              Jin chapters me marks 50% se kam aaye. Sabse weak chapter pehle.
            </p>
          </div>
          <span className="rounded-md bg-[#D92D20] px-2.5 py-1 text-xs font-extrabold text-white">
            {weakChapters.length} / {chapterBreakdown.length} Weak
          </span>
        </div>

        {weakChapters.length === 0 ? (
          <p className="mt-5 rounded-xl border border-[#111111] bg-[#0A0A0A] px-4 py-3 text-sm font-bold text-white">
            Shabaash! Koi weak chapter nahi mila — saare chapters me 50% se
            zyada marks aaye.
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {weakChapters.map((ch, idx) => (
              <div
                key={`${ch.subject}-${ch.chapter}`}
                className="rounded-xl border border-[#111111] bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#0A0A0A] px-2 py-0.5 text-xs font-bold text-white">
                    {ch.subject}
                  </span>
                  {idx === 0 && (
                    <span className="rounded-full bg-[#D92D20] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      Sabse Weak
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-extrabold text-[#111111]">
                  {ch.chapter}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold">
                  <span className="text-[#111111]">
                    {ch.marks} / {ch.maxMarks} Marks
                  </span>
                  {ch.incorrect > 0 && (
                    <span className="text-[#D92D20]">
                      ✗ {ch.incorrect} Galat
                    </span>
                  )}
                  {ch.unattempted > 0 && (
                    <span className="text-[#111111]">
                      • {ch.unattempted} Chhoda
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Question-wise Solution Review */}
      <section className="mt-8 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
        <div className="flex flex-col justify-between gap-4 border-b border-[#111111] pb-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-black text-[#D92D20]">
              Question-wise Answer Key &amp; Solutions
            </h2>
            <p className="text-sm text-[#111111]">
              Har question ka sahi answer aur short explanation check karo.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "CORRECT", label: "Correct" },
                { id: "INCORRECT", label: "Incorrect" },
                { id: "UNATTEMPTED", label: "Unattempted" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  reviewFilter === f.id
                    ? "bg-[#D92D20] text-white"
                    : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                }`}
              >
                {f.label}
              </button>
            ))}

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
              aria-label="Filter by Subject"
            >
              <option value="ALL">All Subjects</option>
              {test.subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {filteredQuestions.length === 0 ? (
            <p className="py-6 text-center text-sm font-medium text-[#111111]">
              Is filter mein koi question nahi hai.
            </p>
          ) : (
            filteredQuestions.map((q) => {
              const selected = attempt.responses[q.id] ?? null;
              const isCorrect = selected === q.correctIndex;
              const isWrong = selected !== null && selected !== q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#111111] bg-white p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
                        Q{q.questionNumber}
                      </span>
                      <span className="rounded-md border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 text-xs font-bold text-[#111111]">
                        {q.subject}
                      </span>
                      <span className="text-xs font-semibold text-[#111111]">
                        {q.topic}
                      </span>
                    </div>

                    {isCorrect && (
                      <span className="rounded-full bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
                        +{marking.correct} Correct
                      </span>
                    )}
                    {isWrong && (
                      <span className="rounded-full bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white">
                        -{marking.wrong} Incorrect
                      </span>
                    )}
                    {selected === null && (
                      <span className="rounded-full border border-[#111111] bg-[#FAF7F2] px-3 py-1 text-xs font-bold text-[#111111]">
                        Unattempted
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm font-bold text-[#111111] sm:text-base">
                    {q.text}
                  </p>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      const isRightOpt = idx === q.correctIndex;
                      const isUserWrongOpt =
                        selected === idx && idx !== q.correctIndex;

                      return (
                        <div
                          key={idx}
                          className={`rounded-lg border px-3 py-2 text-xs font-semibold sm:text-sm ${
                            isRightOpt
                              ? "border-[#111111] bg-[#FAF7F2] text-[#111111]"
                              : isUserWrongOpt
                                ? "border-[#D92D20] bg-red-50 text-[#D92D20]"
                                : "border-[#111111] bg-white text-[#111111]"
                          }`}
                        >
                          <span className="mr-2 font-extrabold">
                            {optionLabels[idx]}.
                          </span>
                          {opt}
                          {isRightOpt && (
                            <span className="ml-2 text-xs font-extrabold text-[#111111]">
                              ✓ Correct Answer
                            </span>
                          )}
                          {isUserWrongOpt && (
                            <span className="ml-2 text-xs font-extrabold text-[#D92D20]">
                              ✗ Your Choice
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 rounded-lg border border-[#111111] bg-[#FAF7F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#111111] sm:text-sm">
                    <span className="font-extrabold text-[#D92D20]">
                      Solution:{" "}
                    </span>
                    {q.explanation}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Bottom 2 Action Buttons: [ < Home ] [ < All Tests ] */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>
        <Link
          href="/tests"
          className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Tests
        </Link>
      </div>
    </div>
  );
}
