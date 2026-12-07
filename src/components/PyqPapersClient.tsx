"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Clock, FileQuestion, PlayCircle } from "lucide-react";
import { fetchPublicSiteData } from "@/lib/adminStore";
import { formatTimer } from "@/lib/examUtils";
import type { MockTest } from "@/types/test";

type PyqFilter = "ALL" | "JEE Main" | "JEE Advanced";

export function PyqPapersClient() {
  const [tests, setTests] = useState<MockTest[]>([]);
  const [filter, setFilter] = useState<PyqFilter>("ALL");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchPublicSiteData().then((d) => {
      if (!active) return;
      setTests(d.activeTests);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const pyqPapers = tests.filter(
    (t) =>
      t.paperType === "PYQ" ||
      t.title.toLowerCase().includes("pyq") ||
      t.title.toLowerCase().includes("advanced")
  );

  const visiblePapers = pyqPapers.filter((p) => {
    if (filter === "ALL") return true;
    if (filter === "JEE Advanced") {
      return (
        p.pyqLevel === "JEE Advanced" ||
        p.title.toLowerCase().includes("advanced")
      );
    }
    return (
      p.pyqLevel === "JEE Main" || !p.title.toLowerCase().includes("advanced")
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
              Aaditya Prime PYQ Vault
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
              PYQ Papers — JEE Main + Advanced
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-white sm:text-base">
              Previous Year Question papers ko bilkul NTA CBT mode mein attempt
              karo.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["ALL", "JEE Main", "JEE Advanced"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition sm:text-sm ${
                  filter === tab
                    ? "bg-[#D92D20] text-white"
                    : "border border-white/30 bg-[#111111] text-white hover:bg-white hover:text-[#111111]"
                }`}
              >
                {tab === "ALL" ? "All PYQ Papers" : tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PYQ Papers Grid */}
      {!loaded ? (
        <div className="mt-8 rounded-2xl border border-[#111111] bg-white p-10 text-center text-sm font-bold text-[#111111]">
          Loading PYQ Papers...
        </div>
      ) : visiblePapers.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#111111] bg-white p-10 text-center shadow-md shadow-black/5">
          <p className="text-lg font-black text-[#D92D20]">No Data Yet</p>
          <p className="mt-1 text-xs font-semibold text-[#111111]">
            Abhi koi PYQ Paper Live nahi hai, Jaldi Aayega.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {visiblePapers.map((paper) => (
            <article
              key={paper.id}
              className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 transition hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
                      {paper.pyqLevel ?? paper.exam}
                    </span>
                    {paper.yearLabel && (
                      <span className="rounded-lg border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 text-xs font-extrabold text-[#111111]">
                        Year {paper.yearLabel}
                      </span>
                    )}
                  </div>
                  <span className="rounded-full bg-[#D92D20] px-3 py-0.5 text-xs font-extrabold text-white">
                    PYQ PAPER
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-black text-[#D92D20]">
                  {paper.title}
                </h2>
                <p className="mt-1 text-sm text-[#111111]">{paper.subtitle}</p>

                <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-3.5 text-center">
                  <div>
                    <FileQuestion className="mx-auto h-4 w-4 text-[#D92D20]" />
                    <p className="mt-1 text-[11px] font-bold text-[#111111]">
                      Questions
                    </p>
                    <p className="text-sm font-black text-[#111111]">
                      {paper.totalQuestions}
                    </p>
                  </div>
                  <div className="border-x border-[#111111]">
                    <Award className="mx-auto h-4 w-4 text-[#D92D20]" />
                    <p className="mt-1 text-[11px] font-bold text-[#111111]">
                      Marks
                    </p>
                    <p className="text-sm font-black text-[#111111]">
                      {paper.totalMarks}
                    </p>
                  </div>
                  <div>
                    <Clock className="mx-auto h-4 w-4 text-[#111111]" />
                    <p className="mt-1 text-[11px] font-bold text-[#111111]">
                      Time
                    </p>
                    <p className="font-mono text-sm font-black text-[#111111]">
                      {formatTimer(paper.durationSeconds)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <Link
                  href={`/exam/${paper.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D92D20] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
                >
                  <PlayCircle className="h-4 w-4" />
                  Attempt PYQ in CBT Mode
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
