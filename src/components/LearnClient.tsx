"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Library,
  Trophy,
} from "lucide-react";
import {
  CHAPTER_NOTES,
  CUTOFF_TABLE,
  FORMULA_SHEETS,
  NOTES_LIBRARY_BOOKS,
  UNIQUE_PYQ_CONCEPTS,
} from "@/data/learnData";

type LearnTab = "notes" | "pyqs" | "library" | "resources";
type SubjectFilter = "All" | "Physics" | "Chemistry" | "Maths";

export function LearnClient() {
  const [activeTab, setActiveTab] = useState<LearnTab>("notes");
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("All");
  const [selectedBookSubject, setSelectedBookSubject] = useState<
    "Physics" | "Chemistry" | "Maths"
  >("Physics");
  const [revealedPyqKeys, setRevealedPyqKeys] = useState<Record<string, boolean>>(
    {}
  );

  const tabs: { id: LearnTab; label: string; icon: typeof BookOpen }[] = [
    { id: "notes", label: "Chapter-wise Notes", icon: BookOpen },
    { id: "pyqs", label: "Unique PYQ", icon: Layers },
    { id: "library", label: "Notes Library", icon: Library },
    { id: "resources", label: "Free Resources", icon: FileSpreadsheet },
  ];

  const subjects: SubjectFilter[] = ["All", "Physics", "Chemistry", "Maths"];

  const filteredNotes = CHAPTER_NOTES.filter((n) =>
    subjectFilter === "All" ? true : n.subject === subjectFilter
  );

  const filteredPyqGroups = UNIQUE_PYQ_CONCEPTS.filter((g) =>
    subjectFilter === "All" ? true : g.subject === subjectFilter
  );

  const activeBookNotes = CHAPTER_NOTES.filter(
    (n) => n.subject === selectedBookSubject
  );

  const optionLabels = ["A", "B", "C", "D"] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Hero Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
          <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          Aaditya Prime • LEARN HUB
        </div>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
          LEARN — Notes, Unique PYQs &amp; Free Resources
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white sm:text-base">
          Chapter-wise short notes, ek concept ke saare PYQs ek saath, 3-Book
          Notes Library, Formula Sheets aur Cut-off data.
        </p>

        {/* Sub-section Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition sm:text-sm ${
                  active
                    ? "bg-[#D92D20] text-white"
                    : "border border-white/30 bg-[#111111] text-white hover:bg-white hover:text-[#111111]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject Filter Bar for Notes & PYQ */}
      {(activeTab === "notes" || activeTab === "pyqs") && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black text-[#D92D20] sm:text-2xl">
            {activeTab === "notes"
              ? "Chapter-wise Revision Notes"
              : "Unique PYQ — Ek Concept ke Saare PYQ"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                  subjectFilter === sub
                    ? "bg-[#D92D20] text-white"
                    : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 1. CHAPTER-WISE NOTES */}
      {activeTab === "notes" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
                    {note.subject}
                  </span>
                  <span className="text-xs font-bold text-[#D92D20]">
                    Quick Revision
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-black text-[#D92D20] sm:text-xl">
                  {note.chapter}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#111111]">
                  {note.summary}
                </p>

                <ul className="mt-4 space-y-2">
                  {note.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs font-medium text-[#111111] sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 space-y-2.5">
                <div className="rounded-xl border border-[#111111] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-xs font-bold text-[#111111]">
                  {note.keyFormula}
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-[#D92D20] bg-red-50 px-3.5 py-2.5 text-xs font-bold text-[#D92D20]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Exam Trap: {note.trapWarning}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 2. UNIQUE PYQ — Ek Concept ke saare PYQ ek saath */}
      {activeTab === "pyqs" && (
        <div className="mt-6 space-y-6">
          {filteredPyqGroups.map((group) => (
            <section
              key={group.id}
              className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-4">
                <div>
                  <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
                    {group.subject}
                  </span>
                  <h3 className="mt-2 text-lg font-black text-[#D92D20] sm:text-xl">
                    Concept: {group.conceptName}
                  </h3>
                  <p className="text-xs text-[#111111] sm:text-sm">
                    {group.subtitle}
                  </p>
                </div>
                <span className="rounded-full bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white">
                  {group.pyqs.length} PYQs Together
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {group.pyqs.map((pyq, idx) => {
                  const key = `${group.id}-${idx}`;
                  const isShown = Boolean(revealedPyqKeys[key]);
                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#0A0A0A] px-2.5 py-0.5 text-xs font-extrabold text-white">
                          {pyq.year}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedPyqKeys((prev) => ({
                              ...prev,
                              [key]: !prev[key],
                            }))
                          }
                          className="rounded-lg bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white transition hover:bg-[#B91C1C]"
                        >
                          {isShown ? "Hide Answer" : "Show Answer & Solution"}
                        </button>
                      </div>

                      <p className="mt-3 text-sm font-bold text-[#111111] sm:text-base">
                        {pyq.question}
                      </p>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {pyq.options.map((opt, optIdx) => {
                          const isCorrect =
                            isShown && optIdx === pyq.correctIndex;
                          return (
                            <div
                              key={optIdx}
                              className={`rounded-lg border px-3 py-2 text-xs font-semibold sm:text-sm ${
                                isCorrect
                                  ? "border-[#111111] bg-[#0A0A0A] text-white"
                                  : "border-[#111111] bg-white text-[#111111]"
                              }`}
                            >
                              <span className="mr-2 font-black">
                                {optionLabels[optIdx]}.
                              </span>
                              {opt}
                              {isCorrect && " ✓"}
                            </div>
                          );
                        })}
                      </div>

                      {isShown && (
                        <div className="mt-3 rounded-lg border border-[#D92D20] bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#111111] sm:text-sm">
                          <span className="font-extrabold text-[#D92D20]">
                            Solution:{" "}
                          </span>
                          {pyq.solution}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* 3. NOTES LIBRARY — 3 Books jaisa dikhe (Physics, Chemistry, Maths) */}
      {activeTab === "library" && (
        <div className="mt-8 space-y-8">
          <div>
            <h2 className="text-xl font-black text-[#D92D20] sm:text-2xl">
              Notes Library — 3 Subject Books
            </h2>
            <p className="mt-1 text-sm text-[#111111]">
              Kisi bhi book par click karo aur uske chapter notes padho.
            </p>
          </div>

          {/* 3 Realistic Book Cards */}
          <div className="grid gap-6 md:grid-cols-3">
            {NOTES_LIBRARY_BOOKS.map((book) => {
              const isSelected = selectedBookSubject === book.subject;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelectedBookSubject(book.subject)}
                  className={`group relative flex overflow-hidden rounded-2xl border bg-white text-left shadow-md shadow-black/10 transition hover:-translate-y-1 hover:shadow-xl ${
                    isSelected
                      ? "border-2 border-[#D92D20]"
                      : "border-[#111111]"
                  }`}
                >
                  {/* Book Spine */}
                  <div
                    className={`flex w-5 shrink-0 flex-col items-center justify-between py-4 ${
                      isSelected ? "bg-[#D92D20]" : "bg-[#0A0A0A]"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-white" />
                    <span className="h-10 w-0.5 bg-white" />
                    <span className="h-2 w-2 rounded-full bg-white" />
                  </div>

                  {/* Book Cover Face */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
                          BOOK • {book.subject.toUpperCase()}
                        </span>
                        <span className="text-xs font-extrabold text-[#D92D20]">
                          FREE
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-black text-[#D92D20]">
                        {book.title}
                      </h3>
                      <p className="mt-1 text-xs font-bold text-[#111111]">
                        {book.edition}
                      </p>

                      <ul className="mt-4 space-y-1.5 border-t border-[#111111] pt-3">
                        {book.highlightTopics.map((topic) => (
                          <li
                            key={topic}
                            className="text-xs font-semibold text-[#111111]"
                          >
                            • {topic}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#111111] pt-3 text-xs font-extrabold">
                      <span className="text-[#111111]">
                        {book.chaptersCount} Chapters • {book.pagesCount} Pages
                      </span>
                      <span className="rounded-lg bg-[#D92D20] px-3 py-1 text-white">
                        {isSelected ? "Reading" : "Open Book"}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Open Book Reader Preview */}
          <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-3">
              <h3 className="text-lg font-black text-[#D92D20]">
                Reading: {selectedBookSubject} Book Notes
              </h3>
              <span className="rounded-md bg-[#0A0A0A] px-3 py-1 text-xs font-bold text-white">
                {activeBookNotes.length} Chapters Loaded
              </span>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {activeBookNotes.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-4"
                >
                  <p className="text-base font-black text-[#111111]">
                    {ch.chapter}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#111111]">
                    {ch.summary}
                  </p>
                  <p className="mt-3 rounded-lg border border-[#111111] bg-white px-3 py-2 font-mono text-xs font-bold text-[#D92D20]">
                    {ch.keyFormula}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. FREE RESOURCES — Formula Sheets + Cut-off */}
      {activeTab === "resources" && (
        <div className="mt-8 space-y-10">
          {/* Formula Sheets */}
          <section>
            <h2 className="text-xl font-black text-[#D92D20] sm:text-2xl">
              Free Formula Sheets (Physics, Chemistry, Maths)
            </h2>
            <p className="mt-1 text-sm text-[#111111]">
              Last-minute revision ke liye sabse important formulas ek jagah.
            </p>

            <div className="mt-5 grid gap-6 lg:grid-cols-3">
              {FORMULA_SHEETS.map((sheet) => (
                <div
                  key={sheet.id}
                  className="rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
                      {sheet.subject}
                    </span>
                    <span className="rounded-full bg-[#D92D20] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      FORMULA SHEET
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-black text-[#D92D20]">
                    {sheet.title}
                  </h3>
                  <div className="mt-4 space-y-2.5">
                    {sheet.formulas.map((f) => (
                      <div
                        key={f.name}
                        className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-3"
                      >
                        <p className="text-xs font-extrabold text-[#111111]">
                          {f.name}
                        </p>
                        <p className="mt-1 font-mono text-xs font-bold text-[#D92D20]">
                          {f.expr}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Cut-off Table */}
          <section className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#D92D20]" />
              <h2 className="text-xl font-black text-[#D92D20]">
                JEE Main + Advanced &amp; NEET Cut-off Reference
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#111111]">
              Category-wise qualifying cutoff aur safe target score guide.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-[#111111] bg-[#0A0A0A] text-white">
                    <th className="px-4 py-3 font-extrabold">Exam / Goal</th>
                    <th className="px-4 py-3 font-extrabold">Category</th>
                    <th className="px-4 py-3 font-extrabold">
                      Qualifying Cutoff
                    </th>
                    <th className="px-4 py-3 font-extrabold">
                      Safe Target Score
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {CUTOFF_TABLE.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-[#111111] bg-white even:bg-[#FAF7F2]"
                    >
                      <td className="px-4 py-3 font-extrabold text-[#111111]">
                        {row.exam}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#111111]">
                        {row.category}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#111111]">
                        {row.qualifyingMarksOrPercentile}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-[#D92D20]">
                        {row.targetSafeScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
