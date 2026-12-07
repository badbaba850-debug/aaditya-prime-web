"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, Layers } from "lucide-react";
import { NCERT_PYQ_MAPPINGS } from "@/data/primeFeaturesData";

type SubjectFilter = "All" | "Physics" | "Chemistry" | "Maths" | "Biology";

export function NcertMappingClient() {
  const [subject, setSubject] = useState<SubjectFilter>("All");
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>(
    {}
  );

  const filtered = NCERT_PYQ_MAPPINGS.filter((item) =>
    subject === "All" ? true : item.subject === subject
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
          <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          Aaditya Prime • Line-by-Line Match
        </div>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
          NCERT to PYQ Mapping
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white sm:text-base">
          Dekho kaise NCERT ke exact concepts aur lines se seedhe JEE Main aur
          NEET ke PYQs puche gaye hain.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {(["All", "Physics", "Chemistry", "Maths", "Biology"] as const).map(
            (sub) => (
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
            )
          )}
        </div>
      </div>

      {/* Mapping Cards */}
      <div className="mt-8 space-y-5">
        {filtered.map((item) => {
          const isOpen = Boolean(openSolutions[item.id]);
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
                    {item.subject}
                  </span>
                  <span className="rounded-lg border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 text-xs font-bold text-[#111111]">
                    {item.ncertClass}
                  </span>
                </div>
                <span className="rounded-full bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white">
                  Asked in {item.pyqExamYear}
                </span>
              </div>

              <div className="mt-4 grid items-stretch gap-4 lg:grid-cols-11">
                {/* Left: NCERT Box */}
                <div className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-4 lg:col-span-5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#111111] uppercase">
                    <BookOpen className="h-4 w-4 text-[#D92D20]" />
                    NCERT Source
                  </div>
                  <p className="mt-2 text-sm font-black text-[#D92D20]">
                    {item.ncertChapter}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed font-medium text-[#111111] sm:text-sm">
                    {item.ncertLineHighlight}
                  </p>
                </div>

                {/* Center Connector Arrow */}
                <div className="flex items-center justify-center lg:col-span-1">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0A0A0A] text-white">
                    <ArrowRight className="h-4 w-4 text-[#D92D20]" />
                  </div>
                </div>

                {/* Right: PYQ Box */}
                <div className="rounded-xl border border-[#D92D20] bg-red-50/40 p-4 lg:col-span-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#D92D20] uppercase">
                      <Layers className="h-4 w-4" />
                      Actual PYQ
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenSolutions((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="rounded-lg bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
                    >
                      {isOpen ? "Hide Answer" : "View Answer"}
                    </button>
                  </div>

                  <p className="mt-2 text-sm font-bold text-[#111111]">
                    {item.pyqQuestion}
                  </p>

                  {isOpen && (
                    <div className="mt-3 rounded-lg border border-[#111111] bg-white p-3 text-xs">
                      <p className="font-black text-[#111111]">
                        Answer: {item.pyqAnswer}
                      </p>
                      <p className="mt-1 text-[#111111]">
                        {item.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
