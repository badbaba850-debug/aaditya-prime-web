"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Search, Trophy } from "lucide-react";
import type { TopperEntry } from "@/data/homeFeed";

type ExamTab = "JEE" | "NEET";
type LimitOption = 10 | 25 | 50;

export function LeaderboardClient() {
  const [exam, setExam] = useState<ExamTab>("JEE");
  const [limit, setLimit] = useState<LimitOption>(25);
  const [search, setSearch] = useState("");
  const [jeeRows, setJeeRows] = useState<TopperEntry[]>([]);
  const [neetRows, setNeetRows] = useState<TopperEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch("/api/leaderboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { jee?: TopperEntry[]; neet?: TopperEntry[] }) => {
        if (!active) return;
        setJeeRows(d.jee ?? []);
        setNeetRows(d.neet ?? []);
        setLoaded(true);
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const sourceList =
    limit === 50
      ? [...jeeRows, ...neetRows]
          .sort((a, b) => parseFloat(b.percentile) - parseFloat(a.percentile))
          .map((item, idx) => ({ ...item, rank: idx + 1 }))
      : (exam === "JEE" ? jeeRows : neetRows).slice(0, limit);

  const filtered = sourceList.filter(
    (entry) =>
      entry.name.toLowerCase().includes(search.toLowerCase()) ||
      entry.city.toLowerCase().includes(search.toLowerCase())
  );

  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) return "bg-amber-400 text-[#111111] ring-2 ring-amber-300";
    if (rank === 2) return "bg-[#0A0A0A] text-white";
    if (rank === 3) return "bg-amber-700 text-white";
    return "bg-[#0A0A0A] text-white";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
              Aaditya Prime • Live Rankings
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
              Weekly Leaderboard
            </h1>
            <p className="mt-1.5 text-sm text-white">
              Real test attempts ke base par JEE &amp; NEET rankings.
            </p>
          </div>

          <Link
            href="/tests"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
          >
            <Trophy className="h-4 w-4" />
            Attempt Test &amp; Rank Up
          </Link>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#111111] bg-white p-4 shadow-md shadow-black/5 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {(["JEE", "NEET"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              disabled={limit === 50}
              onClick={() => setExam(tab)}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                limit === 50
                  ? "cursor-not-allowed border border-[#111111] bg-[#FAF7F2] text-[#111111] opacity-50"
                  : exam === tab
                    ? "bg-[#D92D20] text-white"
                    : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
              }`}
            >
              {tab}
            </button>
          ))}

          <span className="mx-1 text-[#111111]">|</span>

          {([10, 25, 50] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setLimit(n)}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                limit === n
                  ? "bg-[#0A0A0A] text-white"
                  : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
              }`}
            >
              Top {n}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-[#111111]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student..."
            className="w-full rounded-xl border border-[#111111] bg-white py-2 pr-3 pl-9 text-xs font-semibold text-[#111111] placeholder:text-[#111111]"
          />
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#111111] bg-white shadow-md shadow-black/5">
        <div className="grid grid-cols-12 border-b border-[#111111] bg-[#0A0A0A] px-4 py-3 text-xs font-black text-white sm:px-6">
          <span className="col-span-2 sm:col-span-1">Rank</span>
          <span className="col-span-5 sm:col-span-5">Student</span>
          <span className="col-span-2 hidden sm:block">Exam</span>
          <span className="col-span-3 text-right sm:col-span-2">Score</span>
          <span className="col-span-2 text-right sm:col-span-2">%ile</span>
        </div>

        {!loaded ? (
          <p className="py-10 text-center text-sm font-bold text-[#111111]">
            Loading Leaderboard...
          </p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm font-bold text-[#111111]">
            No Data Yet — Jab students mock tests submit karenge tab real
            rankings yahan dikhengi.
          </p>
        ) : (
          <div className="divide-y divide-[#111111]">
            {filtered.map((row) => (
              <div
                key={`${row.exam}-${row.rank}-${row.name}`}
                className="grid grid-cols-12 items-center px-4 py-3.5 text-xs transition hover:bg-[#FAF7F2] sm:px-6 sm:text-sm"
              >
                <div className="col-span-2 sm:col-span-1">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black ${getRankBadgeStyle(
                      row.rank
                    )}`}
                  >
                    #{row.rank}
                  </span>
                </div>
                <div className="col-span-5 pr-2 sm:col-span-5">
                  <p className="truncate font-extrabold text-[#111111]">
                    {row.name}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#111111]">
                    {row.city}
                  </p>
                </div>
                <div className="col-span-2 hidden sm:block">
                  <span className="rounded bg-[#0A0A0A] px-2 py-0.5 text-[11px] font-bold text-white">
                    {row.exam}
                  </span>
                </div>
                <div className="col-span-3 text-right font-extrabold text-[#111111] sm:col-span-2">
                  {row.score}
                </div>
                <div className="col-span-2 text-right font-black text-[#D92D20] sm:col-span-2">
                  {row.percentile}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#111111] bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <Award className="h-6 w-6 text-[#D92D20]" />
          <p className="text-xs font-bold text-[#111111] sm:text-sm">
            Apna naam leaderboard mein laane ke liye live mock tests attempt
            karo!
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
