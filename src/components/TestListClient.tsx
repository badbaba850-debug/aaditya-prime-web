"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  Clock,
  FileQuestion,
  PlayCircle,
} from "lucide-react";
import { fetchPublicSiteData } from "@/lib/adminStore";
import { formatTimer } from "@/lib/examUtils";
import { getMarking } from "@/lib/marking";
import type { AdminNotice, ExamType, MockTest } from "@/types/test";

type FilterOption = "ALL" | ExamType;

export function TestListClient() {
  const searchParams = useSearchParams();
  const initialExam = searchParams.get("exam")?.toUpperCase();
  const [filter, setFilter] = useState<FilterOption>(
    initialExam === "JEE" || initialExam === "NEET" ? initialExam : "ALL"
  );
  const [tests, setTests] = useState<MockTest[]>([]);
  const [notices, setNotices] = useState<AdminNotice[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      void fetchPublicSiteData().then((d) => {
        if (!active) return;
        setTests(d.activeTests);
        setNotices(d.notices);
        setLoaded(true);
      });
    };
    load();
    window.addEventListener("aaditya-site-changed", load);
    return () => {
      active = false;
      window.removeEventListener("aaditya-site-changed", load);
    };
  }, []);

  useEffect(() => {
    const param = searchParams.get("exam")?.toUpperCase();
    if (param === "JEE" || param === "NEET") {
      setFilter(param);
    } else if (!param) {
      setFilter("ALL");
    }
  }, [searchParams]);

  const filteredTests = tests.filter((test) =>
    filter === "ALL" ? true : test.exam === filter
  );

  const tabs: { id: FilterOption; label: string; count: number }[] = [
    { id: "ALL", label: "All Tests", count: tests.length },
    {
      id: "JEE",
      label: "JEE Main",
      count: tests.filter((t) => t.exam === "JEE").length,
    },
    {
      id: "NEET",
      label: "NEET UG",
      count: tests.filter((t) => t.exam === "NEET").length,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {notices.length > 0 && (
        <div className="mb-5 rounded-xl border border-[#111111] bg-white px-4 py-3 text-xs font-bold text-[#111111] sm:text-sm">
          <span className="mr-2 rounded bg-[#D92D20] px-2 py-0.5 text-[11px] font-extrabold text-white">
            NOTICE
          </span>
          <span className="font-extrabold">{notices[0].title}:</span>{" "}
          {notices[0].message}
        </div>
      )}

      {/* Black Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
              Aaditya Prime Test Series
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
              JEE Main + Advanced &amp; NEET Mock Tests
            </h1>
            <p className="mt-1.5 text-sm text-white sm:text-base">
              Apna target exam chuno aur bilkul NTA CBT interface par practice
              shuru karo.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
                    active
                      ? "bg-[#D92D20] text-white"
                      : "border border-white/30 bg-[#111111] text-white hover:bg-white hover:text-[#111111]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#111111]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Test Cards Grid */}
      {!loaded ? (
        <div className="mt-8 rounded-2xl border border-[#111111] bg-white p-10 text-center text-sm font-bold text-[#111111]">
          Loading Tests...
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#111111] bg-white p-10 text-center shadow-md shadow-black/5">
          <p className="text-lg font-black text-[#D92D20]">
            Abhi koi Test Live nahi hai, Jaldi Aayega
          </p>
          <p className="mt-1.5 text-xs font-semibold text-[#111111]">
            Admin Panel se naya Test publish hote hi yahan turant dikhega.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filteredTests.map((test) => {
            const price = test.price ?? 0;
            return (
              <article
                key={test.id}
                className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 transition hover:shadow-lg"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
                        {test.exam}
                      </span>
                      <span className="rounded-lg border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 text-xs font-bold text-[#111111]">
                        {test.difficulty}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full bg-[#D92D20] px-3.5 py-1 text-xs font-extrabold tracking-wide text-white">
                      {price === 0 ? "FREE" : `₹${price}`}
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-black text-[#D92D20] sm:text-2xl">
                    {test.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#111111]">{test.subtitle}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {test.subjects.map((sub) => (
                      <span
                        key={sub}
                        className="rounded-md border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 text-xs font-bold text-[#111111]"
                      >
                        {sub}
                      </span>
                    ))}
                    <span className="rounded-md border border-[#D92D20] bg-red-50 px-2.5 py-1 text-xs font-bold text-[#D92D20]">
                      +{test.marksPerCorrect || getMarking(test.exam).correct}{" "}
                      / -{test.negativeMarks ?? getMarking(test.exam).wrong}{" "}
                      Marking
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-4">
                    <div className="flex flex-col items-center text-center">
                      <FileQuestion className="h-4 w-4 text-[#D92D20]" />
                      <span className="mt-1 text-xs font-medium text-[#111111]">
                        Total Questions
                      </span>
                      <span className="mt-0.5 text-base font-black text-[#111111]">
                        {test.totalQuestions}
                      </span>
                    </div>

                    <div className="flex flex-col items-center border-x border-[#111111] text-center">
                      <Award className="h-4 w-4 text-[#D92D20]" />
                      <span className="mt-1 text-xs font-medium text-[#111111]">
                        Total Marks
                      </span>
                      <span className="mt-0.5 text-base font-black text-[#111111]">
                        {test.totalMarks}
                      </span>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <Clock className="h-4 w-4 text-[#111111]" />
                      <span className="mt-1 text-xs font-medium text-[#111111]">
                        Time
                      </span>
                      <span className="mt-0.5 font-mono text-base font-black text-[#111111]">
                        {formatTimer(test.durationSeconds)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <Link
                    href={`/exam/${test.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D92D20] px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
                  >
                    <PlayCircle className="h-4 w-4" />
                    {price === 0 ? "Attempt Test (FREE)" : `Start Test (₹${price})`}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
