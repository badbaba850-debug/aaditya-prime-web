"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Flame,
  Layers,
  PlayCircle,
  X,
} from "lucide-react";
import {
  EXAM_SUBJECTS,
  getPyqsForChapter,
  PRIORITY_GRIDS,
  type ChapterPyq,
  type PriorityChapter,
  type PriorityExam,
  type PrioritySubject,
} from "@/data/priorityGridData";
import { addXp } from "@/lib/progressStore";

const MASTERED_KEY = "aaditya_prime_priority_mastered";

export function PriorityMapClient() {
  const [exam, setExam] = useState<PriorityExam>("JEE");
  const [subject, setSubject] = useState<PrioritySubject>("Physics");
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // Active chapter PYQ modal state
  const [activeChapter, setActiveChapter] = useState<PriorityChapter | null>(
    null
  );
  const [activePyqs, setActivePyqs] = useState<ChapterPyq[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<number, number | null>
  >({});
  const [shownSolutions, setShownSolutions] = useState<Record<number, boolean>>(
    {}
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MASTERED_KEY);
      if (raw) setMasteredIds(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const handleSelectExam = (nextExam: PriorityExam) => {
    setExam(nextExam);
    const validSubjects = EXAM_SUBJECTS[nextExam];
    if (!validSubjects.includes(subject)) {
      setSubject(validSubjects[0]);
    }
  };

  const toggleMastered = (id: string) => {
    const adding = !masteredIds.includes(id);
    const next = adding
      ? [...masteredIds, id]
      : masteredIds.filter((x) => x !== id);
    setMasteredIds(next);
    if (adding) addXp(10);
    try {
      window.localStorage.setItem(MASTERED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const openChapterPyqs = (chapter: PriorityChapter) => {
    setActiveChapter(chapter);
    setActivePyqs(getPyqsForChapter(chapter, subject, exam));
    setSelectedOptions({});
    setShownSolutions({});
  };

  const subjects = EXAM_SUBJECTS[exam];
  const chapters = PRIORITY_GRIDS[exam][subject] ?? [];
  const top10Chapters = chapters.slice(0, 10);
  const next20Chapters = chapters.slice(10, 30);
  const masteredInCurrent = chapters.filter((c) =>
    masteredIds.includes(c.id)
  ).length;
  const optionLabels = ["A", "B", "C", "D"] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* 1. JEE / NEET Selection + Subject Tabs */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
              Aaditya Prime • Weightage Grid
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
              Chapter Priority Map
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-white">
              Apna Exam aur Subject chuno — kisi bhi chapter box par click karke
              uske PYQs solve karo aur Mark Done dabao.
            </p>
          </div>

          {/* JEE / NEET Selection Buttons */}
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="text-[11px] font-extrabold tracking-wider text-white uppercase">
              Select Exam
            </span>
            <div className="flex gap-2.5">
              {(["JEE", "NEET"] as const).map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleSelectExam(ex)}
                  className={`rounded-xl px-6 py-2.5 text-sm font-black transition ${
                    exam === ex
                      ? "bg-[#D92D20] text-white"
                      : "border border-white/30 bg-[#111111] text-white hover:bg-white hover:text-[#111111]"
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Subject Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-5">
          <div className="flex flex-wrap gap-2">
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubject(sub)}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                  subject === sub
                    ? "bg-[#D92D20] text-white"
                    : "border border-white/30 bg-[#111111] text-white hover:bg-white hover:text-[#111111]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <span className="rounded-lg border border-white/30 bg-[#111111] px-3 py-1.5 text-xs font-extrabold text-white">
            Done: {masteredInCurrent} / {chapters.length} Chapters
          </span>
        </div>
      </div>

      {/* 2. WEIGHTAGE GRID (30 Box: 6 Column x 5 Row) */}
      <section className="mt-8 rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#111111] pb-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-[#D92D20] sm:text-3xl">
              WEIGHTAGE - {subject.toUpperCase()}
            </h2>
            <p className="mt-1 text-sm font-extrabold text-[#111111]">
              30 Chapter, 25 Sawaal
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#111111]">
              <span className="h-3.5 w-3.5 rounded bg-[#D92D20]" />
              TOP 10 - AADHA PAPER
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#111111]">
              <span className="h-3.5 w-3.5 rounded border border-[#111111] bg-[#FAF7F2]" />
              Baaki 20 Chapter
            </span>
          </div>
        </div>

        {/* Upar ke 2 Row (Top 10 Chapter) - RED + "TOP 10 - AADHA PAPER" */}
        <div className="mt-6">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#D92D20] px-3 py-1 text-xs font-black tracking-wide text-white uppercase">
              <Flame className="h-3.5 w-3.5" />
              TOP 10 - AADHA PAPER
            </span>
            <span className="text-xs font-bold text-[#111111]">
              Row 1 &amp; 2 (6 × 2 = 10 Chapters)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {top10Chapters.map((ch) => {
              const isDone = masteredIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => openChapterPyqs(ch)}
                  className="group relative flex min-h-[92px] flex-col justify-between rounded-xl border border-[#111111] bg-[#D92D20] p-3 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#B91C1C]"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded bg-[#0A0A0A] px-1.5 py-0.5 text-[10px] font-black text-white">
                      #{String(ch.rank).padStart(2, "0")}
                    </span>
                    {isDone && (
                      <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-black text-[#111111]">
                        ✓ Done
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs font-extrabold leading-snug text-white sm:text-sm">
                    {ch.name}
                  </p>
                  <p className="mt-1 text-[11px] font-black text-white">
                    {ch.questionsRange}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Neeche ke 3 Row (20 Chapter) - WHITE with BLACK BORDER */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded-lg border border-[#111111] bg-[#FAF7F2] px-3 py-1 text-xs font-extrabold text-[#111111] uppercase">
              Baaki 20 Chapter (Row 3, 4 &amp; 5)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
            {next20Chapters.map((ch) => {
              const isDone = masteredIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => openChapterPyqs(ch)}
                  className={`flex min-h-[88px] flex-col justify-between rounded-xl border p-3 text-left shadow-xs transition hover:-translate-y-0.5 ${
                    isDone
                      ? "border-[#111111] bg-[#0A0A0A] text-white"
                      : "border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-black ${
                        isDone
                          ? "bg-[#D92D20] text-white"
                          : "bg-[#0A0A0A] text-white"
                      }`}
                    >
                      #{ch.rank}
                    </span>
                    {isDone && (
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-black text-[#111111]">
                        ✓
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1.5 line-clamp-2 text-xs font-bold leading-snug ${
                      isDone ? "text-white" : "text-[#111111]"
                    }`}
                  >
                    {ch.name}
                  </p>
                  <p className="mt-1 text-[11px] font-extrabold text-[#D92D20]">
                    {ch.questionsRange}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Note: Also show full unified 6x5 visual indicator */}
        <p className="mt-5 rounded-xl border border-[#111111] bg-[#FAF7F2] px-4 py-3 text-center text-xs font-extrabold text-[#111111] sm:text-sm">
          Upar ke 2 Row dekho. Saare Top 10 Chapter wahin hain. Neeche ke 3 Row,
          20 Chapter, poore mila ke utne hi Marks dete hain.
        </p>

        {/* 3. Grid ke neeche RED Box */}
        <div className="mt-5 rounded-2xl border border-[#111111] bg-[#D92D20] p-5 text-white shadow-md sm:p-6">
          <p className="text-sm font-black tracking-wide uppercase sm:text-base">
            WEIGHTAGE SABKO PATA HAI. SEQUENCE TUMHE BANANA HAI.
          </p>
          <p className="mt-1 text-xs font-semibold text-white sm:text-sm">
            Pehle Top 10 Chapter pakke karo, phir baaki 20. Har Chapter ke Last
            5 Saal ke PYQ zaroor solve karo.
          </p>
        </div>
      </section>

      {/* 4. WO 10 CHAPTER JO AADHA PAPER HAIN */}
      <section className="mt-8 rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-4">
          <div>
            <h2 className="text-xl font-black tracking-tight text-[#D92D20] sm:text-2xl">
              WO 10 CHAPTER JO AADHA PAPER HAIN
            </h2>
            <p className="mt-0.5 text-xs text-[#111111] sm:text-sm">
              {exam} • {subject} — Kisi bhi chapter par click karke PYQs kholo
              ya Mark Done karo.
            </p>
          </div>
          <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
            01 – 10 Priority List
          </span>
        </div>

        <div className="mt-5 divide-y divide-[#111111]">
          {top10Chapters.map((ch) => {
            const isDone = masteredIds.includes(ch.id);
            const num = String(ch.rank).padStart(2, "0");
            return (
              <div
                key={ch.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => openChapterPyqs(ch)}
                  className="flex flex-1 items-start gap-3.5 text-left"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D92D20] text-xs font-black text-white">
                    {num}
                  </span>
                  <div>
                    <p className="text-sm font-black text-[#111111] hover:text-[#D92D20] sm:text-base">
                      {ch.name}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#111111]">
                      {ch.tip}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                  <span className="rounded-lg border border-[#D92D20] bg-red-50 px-3 py-1.5 text-xs font-black text-[#D92D20]">
                    {ch.questionsRange}
                  </span>

                  <button
                    type="button"
                    onClick={() => openChapterPyqs(ch)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#D92D20] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    PYQs
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMastered(ch.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                      isDone
                        ? "bg-[#0A0A0A] text-white"
                        : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isDone ? "Done" : "Mark Done"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. CHAPTER PYQ MODAL (Opens when any of the 30 boxes or Top 10 rows is clicked) */}
      {activeChapter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#111111] bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#111111] bg-[#0A0A0A] p-5 text-white">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#D92D20] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    {exam} • {subject}
                  </span>
                  <span className="rounded border border-white/30 bg-[#111111] px-2.5 py-0.5 text-xs font-bold text-white">
                    {activeChapter.questionsRange}
                  </span>
                  {activeChapter.rank <= 10 && (
                    <span className="rounded bg-white px-2 py-0.5 text-[10px] font-black text-[#111111]">
                      TOP 10 - AADHA PAPER
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-xl font-black text-[#D92D20]">
                  #{String(activeChapter.rank).padStart(2, "0")}{" "}
                  {activeChapter.name}
                </h3>
                <p className="mt-0.5 text-xs text-white">
                  {activeChapter.tip}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="rounded-lg p-1.5 text-white hover:bg-[#D92D20]"
                aria-label="Close Chapter PYQs"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body: PYQs List */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {activePyqs.map((pyq, idx) => {
                const picked = selectedOptions[idx] ?? null;
                const isShown = Boolean(shownSolutions[idx]);
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#0A0A0A] px-2.5 py-0.5 text-xs font-extrabold text-white">
                        {pyq.year}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setShownSolutions((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        className="rounded-lg bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
                      >
                        {isShown ? "Hide Solution" : "Show Solution"}
                      </button>
                    </div>

                    <p className="mt-3 text-sm font-bold text-[#111111]">
                      {pyq.question}
                    </p>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {pyq.options.map((opt, optIdx) => {
                        const isPicked = picked === optIdx;
                        const isRight = optIdx === pyq.correctIndex;
                        let cls =
                          "border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]";
                        if (picked !== null || isShown) {
                          if (isRight) {
                            cls = "border-[#111111] bg-[#0A0A0A] text-white";
                          } else if (isPicked) {
                            cls = "border-[#D92D20] bg-[#D92D20] text-white";
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [idx]: optIdx,
                              }))
                            }
                            className={`rounded-lg border px-3 py-2 text-left text-xs font-bold transition ${cls}`}
                          >
                            <span className="mr-1.5 font-black">
                              {optionLabels[optIdx]}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {(isShown || picked !== null) && (
                      <div className="mt-3 rounded-lg border border-[#D92D20] bg-red-50 px-3 py-2 text-xs font-medium text-[#111111]">
                        <span className="font-extrabold text-[#D92D20]">
                          Solution:{" "}
                        </span>
                        {pyq.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modal Footer: Mark Done + Full CBT Practice */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111111] bg-[#FAF7F2] px-5 py-3.5">
              <button
                type="button"
                onClick={() => toggleMastered(activeChapter.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                  masteredIds.includes(activeChapter.id)
                    ? "bg-[#0A0A0A] text-white"
                    : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {masteredIds.includes(activeChapter.id)
                  ? "Marked Done ✓"
                  : "Mark Done (+10 XP)"}
              </button>

              <Link
                href="/tests"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D92D20] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
              >
                <PlayCircle className="h-4 w-4" />
                Open Live Tests
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
