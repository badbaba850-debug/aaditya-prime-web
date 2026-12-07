"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bell,
  BookMarked,
  BookOpen,
  Bot,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Gift,
  Layers,
  Play,
  Pause,
  PlayCircle,
  Target,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  type LatestUploadFilter,
  type TopperEntry,
} from "@/data/homeFeed";
import { NOTES_LIBRARY_BOOKS } from "@/data/learnData";
import {
  DEFAULT_PUBLIC_SITE_DATA,
  fetchPublicSiteData,
} from "@/lib/adminStore";
import { formatTimer } from "@/lib/examUtils";
import { addXp } from "@/lib/progressStore";
import type { PublicSiteData } from "@/types/test";

type MiniPaletteState = "not_visited" | "answered" | "not_answered" | "review";

const FAQ_ITEMS = [
  {
    q: "Is Aaditya Prime free to use?",
    a: "Haan! Free ₹0 plan mein saare Free Mock Tests, NTA CBT Interface, Test IQ Report, Formula Sheets, Priority Map, Planner Maker, Focus Mode, AI Doubt Solver aur Community sab free hain.",
  },
  {
    q: "Which exams does Aaditya Prime support?",
    a: "JEE Main + Advanced & NEET — teeno ke liye NTA pattern mocks, PYQ papers aur NCERT-to-PYQ mapping available hai.",
  },
  {
    q: "What is a Unique PYQ?",
    a: "Ek hi concept par alag-alag saal mein NTA ne jitne variants puche hain, un sabko ek group mein diya gaya hai taaki ek concept solve karke aap 5–7 PYQs master kar sako.",
  },
  {
    q: "How does Test IQ Report work?",
    a: "Har test submit karne ke turant baad Test IQ aapki Accuracy, Speed, Negative-Marking Selection aur Subject Balance ko 160-point scale par score karke weak chapters dikhata hai.",
  },
  {
    q: "Can I add my own Tests & Questions?",
    a: "Haan! /admin page par Admin login karke aap apne khud ke Tests, Questions, Plans, Coupons aur Website settings manage kar sakte hain.",
  },
];

export function HomeClient() {
  const trendingScrollRef = useRef<HTMLDivElement>(null);
  const [uploadFilter, setUploadFilter] = useState<LatestUploadFilter | null>(
    null
  );
  const [siteData, setSiteData] = useState<PublicSiteData>(
    DEFAULT_PUBLIC_SITE_DATA
  );
  const [jeeBoard, setJeeBoard] = useState<TopperEntry[]>([]);
  const [neetBoard, setNeetBoard] = useState<TopperEntry[]>([]);
  const [siteLoaded, setSiteLoaded] = useState(false);

  // Hero interactive "Aaj ki list?" state
  const [heroChecklist, setHeroChecklist] = useState<Record<string, boolean>>({
    pyqs: true,
    focus: false,
    planner: false,
    arena: false,
  });

  // Interactive Bento Card 1: Unique PYQ reveal
  const [selectedPyqChip, setSelectedPyqChip] = useState<number>(0);

  // Interactive Bento Card 2: Mini Focus Timer
  const [miniFocusSec, setMiniFocusSec] = useState(25 * 60);
  const [miniFocusRunning, setMiniFocusRunning] = useState(false);

  // Interactive Bento Card 3: Mini Mind Arena duel
  const [miniArenaPick, setMiniArenaPick] = useState<number | null>(null);

  // Interactive Bento Card 4: Interactive NTA 1-20 Palette
  const [miniPalette, setMiniPalette] = useState<MiniPaletteState[]>(() =>
    Array.from({ length: 20 }, (_, i) =>
      i < 4
        ? "answered"
        : i === 4 || i === 9
          ? "not_answered"
          : i === 7
            ? "review"
            : "not_visited"
    )
  );

  // Interactive Bento Card 5: 5-Stage Planner
  const [miniStages, setMiniStages] = useState<boolean[]>([
    true,
    true,
    false,
    false,
    false,
  ]);

  // Interactive Bento Card 6: Streak checklist
  const [miniStreakTasks, setMiniStreakTasks] = useState<boolean[]>([
    true,
    false,
    false,
  ]);

  // FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    const loadAll = () => {
      void fetchPublicSiteData().then((d) => {
        if (!active) return;
        setSiteData(d);
        setSiteLoaded(true);
      });
      void fetch("/api/leaderboard", { cache: "no-store" })
        .then((r) => r.json())
        .then((b: { jee?: TopperEntry[]; neet?: TopperEntry[] }) => {
          if (!active) return;
          setJeeBoard(b.jee ?? []);
          setNeetBoard(b.neet ?? []);
        })
        .catch(() => undefined);
    };
    loadAll();
    window.addEventListener("aaditya-site-changed", loadAll);
    return () => {
      active = false;
      window.removeEventListener("aaditya-site-changed", loadAll);
    };
  }, []);

  useEffect(() => {
    if (!miniFocusRunning) return;
    const id = setInterval(() => {
      setMiniFocusSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [miniFocusRunning]);

  const activeTests = siteData.activeTests;
  const notices = siteData.notices;
  const trendingTests = activeTests.slice(0, 8);
  const jeeTests = activeTests.filter((t) => t.exam === "JEE");
  const neetTests = activeTests.filter((t) => t.exam === "NEET");
  const filteredUploads =
    uploadFilter === "JEE"
      ? jeeTests
      : uploadFilter === "NEET"
        ? neetTests
        : [];

  const scrollTrending = (direction: "left" | "right") => {
    if (!trendingScrollRef.current) return;
    trendingScrollRef.current.scrollBy({
      left: direction === "left" ? -310 : 310,
      behavior: "smooth",
    });
  };

  const cyclePaletteCell = (idx: number) => {
    const order: MiniPaletteState[] = [
      "not_visited",
      "answered",
      "not_answered",
      "review",
    ];
    setMiniPalette((prev) =>
      prev.map((st, i) => {
        if (i !== idx) return st;
        const nextIdx = (order.indexOf(st) + 1) % order.length;
        return order[nextIdx];
      })
    );
  };

  const handleHeroTileClick = (key: string) => {
    if (!heroChecklist[key]) {
      setHeroChecklist((prev) => ({ ...prev, [key]: true }));
      addXp(15);
    }
  };

  const heroDoneCount = Object.values(heroChecklist).filter(Boolean).length;
  const miniStagesDone = miniStages.filter(Boolean).length;
  const miniStreakDone = miniStreakTasks.filter(Boolean).length;

  const miniPyqChips = [
    {
      year: "JEE 24",
      label: "Radial nodes of 3p orbital?",
      ans: "n − l − 1 = 3 − 1 − 1 = 1 radial node",
    },
    {
      year: "JEE 23",
      label: "Angular nodes of 4d orbital?",
      ans: "l = 2 angular nodes",
    },
    {
      year: "NEET 22",
      label: "Total nodes in 4f orbital?",
      ans: "n − 1 = 4 − 1 = 3 total nodes",
    },
  ];

  const uploadFilters: LatestUploadFilter[] = ["All", "JEE", "NEET"];

  return (
    <div className="text-[#111111]">
      {/* 1. HERO BLACK BOX (#0A0A0A) + CREAM/WHITE/RED PRICING-MATCHED THEME */}
      <section className="border-b border-[#111111] bg-[#0A0A0A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="mb-5 flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-extrabold text-white">
              <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
              JEE Main + Advanced &amp; NEET • Padho Prime. Jeeto Prime.
            </span>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Hero Copy + Stats */}
            <div className="lg:col-span-7">
              <h1 className="text-3xl font-black tracking-tight text-[#D92D20] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                {siteData.settings.heroHeadline}
              </h1>
              <p className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                {siteData.settings.heroSubheadline}{" "}
                <span className="text-[#D92D20]">
                  {siteData.settings.brandName}.
                </span>
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white sm:text-base">
                Real NTA Computer Based Test screen, JEE Main + Advanced PYQ
                Papers, Chapter Priority Map, NCERT-to-PYQ Mapping, AI Doubt
                Solver, Planner + Focus Mode, aur Test IQ Report — ek hi jagah.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href={
                    trendingTests[0] ? `/exam/${trendingTests[0].id}` : "/tests"
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-7 py-3.5 text-base font-extrabold text-white transition hover:bg-[#B91C1C]"
                >
                  <PlayCircle className="h-5 w-5" />
                  Start Test
                </Link>
                <a
                  href="#spaces"
                  className="inline-flex items-center gap-2 rounded-xl border border-white bg-white px-6 py-3.5 text-sm font-bold text-[#111111] transition hover:bg-[#FAF7F2] sm:text-base"
                >
                  See what&apos;s inside
                  <ArrowRight className="h-4 w-4 text-[#D92D20]" />
                </a>
              </div>

              {/* 4 Real Stat Tiles */}
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { num: String(siteData.stats.activeTests), label: "Live Tests" },
                  {
                    num: String(siteData.stats.totalUsers),
                    label: "Registered Users",
                  },
                  {
                    num: String(siteData.stats.totalAttempts),
                    label: "Tests Attempted",
                  },
                  { num: String(siteData.stats.proUsers), label: "Pro Users" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[#111111] bg-white p-3.5 text-[#111111]"
                  >
                    <p className="text-xl font-black text-[#111111] sm:text-2xl">
                      {stat.num}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#111111]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive "Aaj ki list? Dekhte jao." Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#111111] bg-white p-5 text-[#111111] shadow-xl">
                <div className="flex items-center justify-between border-b border-[#111111] pb-3">
                  <span className="rounded-full border border-[#111111] bg-[#FAF7F2] px-3 py-1 text-xs font-bold text-[#111111]">
                    Aaj ki list? Dekhte jao.
                  </span>
                  <span className="text-xs font-extrabold text-[#D92D20]">
                    {heroDoneCount}/4 done today
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[
                    {
                      key: "pyqs",
                      title: "15 PYQs / Mock",
                      sub: "Unique PYQs & CBT",
                      href: "/tests",
                    },
                    {
                      key: "focus",
                      title: "Focus Block",
                      sub: "25:00 Deep Timer",
                      href: "/plan-focus",
                    },
                    {
                      key: "planner",
                      title: "Priority Chapter",
                      sub: "Tier 1 Must-Do",
                      href: "/priority-map",
                    },
                    {
                      key: "arena",
                      title: "Mind Arena Duel",
                      sub: "+25 XP per Q",
                      href: "/play",
                    },
                  ].map((tile) => {
                    const checked = heroChecklist[tile.key];
                    return (
                      <Link
                        key={tile.key}
                        href={tile.href}
                        onClick={() => handleHeroTileClick(tile.key)}
                        className={`block cursor-pointer select-none rounded-xl border p-3 transition-all duration-150 active:scale-[0.97] active:shadow-inner ${
                          checked
                            ? "border-[#D92D20] bg-red-50 hover:shadow-sm"
                            : "border-[#111111] bg-white hover:bg-[#FAF7F2] hover:shadow-sm"
                        }`}
                      >
                        <div className="flex w-full items-start justify-between gap-2 text-left">
                          <div>
                            <p className="text-xs font-extrabold text-[#111111]">
                              {tile.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#111111]">
                              {tile.sub}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] font-black ${
                              checked
                                ? "border-[#D92D20] bg-[#D92D20] text-white"
                                : "border-[#111111] bg-white text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                        </div>
                        <span className="mt-2 inline-block text-[10px] font-bold text-[#D92D20]">
                          Open →
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlight Ticker Bar */}
      <div className="border-b border-[#111111] bg-white py-2.5 text-[#111111]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 text-xs font-bold text-[#111111]">
          <span>JEE Main + Advanced PYQ Papers</span>
          <span className="text-[#D92D20]">•</span>
          <span>Real NTA CBT Screen + Test IQ</span>
          <span className="text-[#D92D20]">•</span>
          <span>NCERT to PYQ Mapping</span>
          <span className="text-[#D92D20]">•</span>
          <span>AI Doubt Solver</span>
          <span className="text-[#D92D20]">•</span>
          <span>Mind Arena + Leaderboard</span>
        </div>
      </div>

      {/* Admin Announcement Banner */}
      {siteData.settings.announcementText && (
        <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#111111] bg-[#0A0A0A] px-4 py-2.5 text-xs font-bold text-white sm:text-sm">
            <span className="rounded bg-[#D92D20] px-2 py-0.5 text-[10px] font-extrabold text-white">
              ANNOUNCEMENT
            </span>
            <span>{siteData.settings.announcementText}</span>
          </div>
        </div>
      )}

      {/* Admin Notice Strip */}
      {notices.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#111111] bg-white px-4 py-2.5 text-xs font-bold text-[#111111] sm:text-sm">
            <Bell className="h-4 w-4 shrink-0 text-[#D92D20]" />
            <span className="rounded bg-[#D92D20] px-2 py-0.5 text-[10px] font-extrabold text-white">
              NOTICE
            </span>
            <span className="truncate">
              <strong className="text-[#111111]">{notices[0].title}:</strong>{" "}
              {notices[0].message}
            </span>
          </div>
        </div>
      )}

      {/* 2. LIVE TESTS — Sirf Admin Panel se banaye gaye Active Tests */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#111111] uppercase">
              <Flame className="h-4 w-4 text-[#D92D20]" />
              Live on Platform
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-[#D92D20] sm:text-3xl">
              LIVE TESTS
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrending("left")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#111111] bg-white text-[#111111] transition hover:bg-[#FAF7F2]"
              aria-label="Scroll Trending Left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrending("right")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#111111] bg-white text-[#111111] transition hover:bg-[#FAF7F2]"
              aria-label="Scroll Trending Right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {!siteLoaded ? (
          <div className="mt-5 rounded-2xl border border-[#111111] bg-white p-8 text-center text-sm font-bold text-[#111111]">
            Loading Live Tests...
          </div>
        ) : trendingTests.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-[#111111] bg-white p-8 text-center shadow-md shadow-black/5">
            <p className="text-base font-black text-[#D92D20] sm:text-lg">
              Abhi koi Test Live nahi hai, Jaldi Aayega
            </p>
            <p className="mt-1 text-xs font-semibold text-[#111111]">
              Admin Panel se naya Test publish hote hi yahan turant dikhega.
            </p>
          </div>
        ) : (
          <div
            ref={trendingScrollRef}
            className="mt-5 flex flex-nowrap gap-4 overflow-x-auto pb-4 snap-x snap-mandatory"
          >
            {trendingTests.map((test) => {
              const price = test.price ?? 0;
              return (
                <article
                  key={test.id}
                  className="flex w-[275px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 transition hover:shadow-lg sm:w-[300px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
                        {test.exam} • {test.difficulty}
                      </span>
                      <span className="rounded-full bg-[#D92D20] px-3 py-0.5 text-xs font-extrabold text-white">
                        {price === 0 ? "FREE" : `₹${price}`}
                      </span>
                    </div>

                    <h3 className="mt-3.5 text-lg font-extrabold text-[#D92D20]">
                      {test.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[#111111]">
                      {test.subtitle}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#111111] bg-[#FAF7F2] p-2.5 text-center">
                      <div>
                        <p className="text-[10px] font-bold text-[#111111] uppercase">
                          Qs
                        </p>
                        <p className="text-sm font-black text-[#111111]">
                          {test.totalQuestions}
                        </p>
                      </div>
                      <div className="border-x border-[#111111]">
                        <p className="text-[10px] font-bold text-[#111111] uppercase">
                          Marks
                        </p>
                        <p className="text-sm font-black text-[#111111]">
                          {test.totalMarks}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-[#111111] uppercase">
                          Time
                        </p>
                        <p className="font-mono text-xs font-black text-[#111111]">
                          {formatTimer(test.durationSeconds)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/exam/${test.id}`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D92D20] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Start Test
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FIVE SPACES ARCHITECTURE */}
      <section
        id="spaces"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <p className="text-xs font-extrabold tracking-widest text-[#111111] uppercase">
          Five Spaces
        </p>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-[#D92D20] sm:text-3xl">
          Everything a JEE Main + Advanced &amp; NEET day needs, in one place.
        </h2>

        <div className="mt-6 space-y-4">
          {/* 01 Learn */}
          <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-black text-[#111111]">01</span>
                <h3 className="text-xl font-black text-[#D92D20]">Learn</h3>
                <p className="mt-1 text-sm text-[#111111]">
                  Physics, Chemistry, Maths &amp; Biology chapter-by-chapter
                  notes, mapped PYQs aur instant AI Doubt Solver.
                </p>
              </div>
              <Link
                href="/learn"
                className="rounded-xl bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
              >
                Open Learn →
              </Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Chapter Priority Map",
                  desc: "ROI score, weightage % & Tier 1-3 order",
                  href: "/priority-map",
                  icon: Target,
                },
                {
                  title: "PYQ Papers (Main + Adv)",
                  desc: "JEE Main 2024/25 & Advanced CBT sets",
                  href: "/pyq-papers",
                  icon: Layers,
                },
                {
                  title: "Test Series & Test IQ",
                  desc: "NTA screen + 160-pt Test IQ Report",
                  href: "/tests",
                  icon: Trophy,
                },
                {
                  title: "NCERT to PYQ Mapping",
                  desc: "Direct NCERT lines matched with PYQs",
                  href: "/ncert-mapping",
                  icon: BookOpen,
                },
                {
                  title: "Notes Library (3 Books)",
                  desc: "Physics, Chemistry & Maths books",
                  href: "/learn",
                  icon: BookMarked,
                },
                {
                  title: "Buddy Pet Assistant (Gemini)",
                  desc: "Floating Robot Pet — Photo, Voice & Formula solver",
                  href: "#buddy",
                  icon: Bot,
                  opensBuddy: true,
                },
                {
                  title: "Mentorship by Aaditya Prime Toppers",
                  desc: "Direct exam strategy & guidance from toppers",
                  href: "/community",
                  icon: Award,
                },
              ].map((item) => {
                const Icon = item.icon;
                if ("opensBuddy" in item && item.opensBuddy) {
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(new Event("aaditya-open-buddy"))
                      }
                      className="flex items-start gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-3.5 text-left transition hover:bg-white"
                    >
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
                      <div>
                        <p className="text-sm font-extrabold text-[#111111]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#111111]">{item.desc}</p>
                      </div>
                    </button>
                  );
                }
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="flex items-start gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-3.5 transition hover:bg-white"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#111111]">{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 02 Plan & Focus + 03 Community + 04 Play & Compete + 05 Free Resources */}
          <div className="grid gap-4 md:grid-cols-2">
            <Link
              href="/plan-focus"
              className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">02</span>
                <CalendarCheck2 className="h-5 w-5 text-[#D92D20]" />
              </div>
              <h3 className="mt-2 text-xl font-black text-[#D92D20]">
                Plan &amp; Focus
              </h3>
              <p className="mt-1 text-sm text-[#111111]">
                Planner Maker, 5-Stage Chapter Tracker, Circular Focus Mode
                Timer, Distraction-Free Player &amp; Auto Mistakes Journal.
              </p>
              <span className="mt-4 inline-block text-xs font-extrabold text-[#111111]">
                Open Plan &amp; Focus →
              </span>
            </Link>

            <Link
              href="/community"
              className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">03</span>
                <Users className="h-5 w-5 text-[#D92D20]" />
              </div>
              <h3 className="mt-2 text-xl font-black text-[#D92D20]">
                Community
              </h3>
              <p className="mt-1 text-sm text-[#111111]">
                Global Student Feed par doubts &amp; tricks share karo, aur apne
                city ke JEE Main + Advanced &amp; NEET peers dhundho.
              </p>
              <span className="mt-4 inline-block text-xs font-extrabold text-[#111111]">
                Open Community →
              </span>
            </Link>

            <Link
              href="/play"
              className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">04</span>
                <Trophy className="h-5 w-5 text-[#D92D20]" />
              </div>
              <h3 className="mt-2 text-xl font-black text-[#D92D20]">
                Play &amp; Compete
              </h3>
              <p className="mt-1 text-sm text-[#111111]">
                Mind Arena 10-second rapid duel game, Live XP Leaderboard aur
                Daily Study Streak rewards.
              </p>
              <span className="mt-4 inline-block text-xs font-extrabold text-[#111111]">
                Open Play &amp; Compete →
              </span>
            </Link>

            <Link
              href="/learn"
              className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#111111]">05</span>
                <Gift className="h-5 w-5 text-[#D92D20]" />
              </div>
              <h3 className="mt-2 text-xl font-black text-[#D92D20]">
                Free Resources
              </h3>
              <p className="mt-1 text-sm text-[#111111]">
                Formula Sheets, JEE Main + Advanced &amp; NEET Cut-off Tables,
                Chapter Notes &amp; Unique Concept PYQs — bina login ke free.
              </p>
              <span className="mt-4 inline-block text-xs font-extrabold text-[#111111]">
                Open Free Resources →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* INTERACTIVE BENTO PLAYGROUND ("Poke it. Every card below works.") */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold tracking-widest text-[#111111] uppercase">
            Live Preview
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[#D92D20] sm:text-3xl">
            Poke it. Every card below works.
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-12">
            {/* Bento 1: Unique PYQs Interactive */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 md:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#D92D20] uppercase">
                    Unique PYQs
                  </span>
                  <Link
                    href="/learn"
                    className="text-xs font-bold text-[#111111] hover:text-[#D92D20]"
                  >
                    Open →
                  </Link>
                </div>
                <h3 className="mt-2 text-lg font-black text-[#111111]">
                  Solve one concept. Cover multiple NTA PYQs.
                </h3>
                <p className="mt-1 text-xs text-[#111111]">
                  Concept:{" "}
                  <strong className="text-[#111111]">
                    radial nodes = n − l − 1, angular nodes = l
                  </strong>
                </p>

                <div className="mt-4 space-y-2">
                  {miniPyqChips.map((chip, idx) => (
                    <button
                      key={chip.year}
                      type="button"
                      onClick={() => setSelectedPyqChip(idx)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                        selectedPyqChip === idx
                          ? "border-[#D92D20] bg-red-50 text-[#111111]"
                          : "border-[#111111] bg-[#FAF7F2] text-[#111111] hover:bg-white"
                      }`}
                    >
                      <span>
                        <span className="mr-2 rounded bg-[#0A0A0A] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                          {chip.year}
                        </span>
                        {chip.label}
                      </span>
                      <span className="text-[#D92D20]">Tap</span>
                    </button>
                  ))}
                </div>

                <div className="mt-3 rounded-xl bg-[#0A0A0A] px-3.5 py-2.5 text-xs font-bold text-white">
                  <span className="text-[#D92D20]">Answer: </span>
                  {miniPyqChips[selectedPyqChip].ans}
                </div>
              </div>
            </div>

            {/* Bento 2: Live Circular Focus Mode */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 md:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#D92D20] uppercase">
                  Focus Mode
                </span>
                <Link
                  href="/plan-focus"
                  className="text-xs font-bold text-[#111111] hover:text-[#D92D20]"
                >
                  Open →
                </Link>
              </div>
              <h3 className="mt-1 text-lg font-black text-[#111111]">
                Time every subject.
              </h3>

              <div className="my-4 flex flex-col items-center justify-center">
                {(() => {
                  const total = 25 * 60;
                  const pct = miniFocusSec / total;
                  const r = 46;
                  const c = 2 * Math.PI * r;
                  const off = c * (1 - pct);
                  return (
                    <div className="relative flex h-32 w-32 items-center justify-center">
                      <svg className="h-32 w-32 -rotate-90" viewBox="0 0 112 112">
                        <circle
                          cx="56"
                          cy="56"
                          r={r}
                          stroke="#111111"
                          strokeOpacity="0.15"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r={r}
                          stroke="#D92D20"
                          strokeWidth="8"
                          strokeLinecap="round"
                          fill="none"
                          strokeDasharray={c}
                          strokeDashoffset={off}
                        />
                      </svg>
                      <span className="absolute font-mono text-xl font-black text-[#111111]">
                        {formatTimer(miniFocusSec).slice(2)}
                      </span>
                    </div>
                  );
                })()}
              </div>

              <button
                type="button"
                onClick={() => setMiniFocusRunning((v) => !v)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D92D20] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
              >
                {miniFocusRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause Session
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Start 25:00 Focus
                  </>
                )}
              </button>
            </div>

            {/* Bento 3: Mind Arena 10-Second Duel */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 md:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#D92D20] uppercase">
                    Mind Arena
                  </span>
                  <Link
                    href="/play"
                    className="text-xs font-bold text-[#111111] hover:text-[#D92D20]"
                  >
                    Open →
                  </Link>
                </div>
                <h3 className="mt-1 text-lg font-black text-[#111111]">
                  A 10-second duel.
                </h3>
                <div className="mt-4 rounded-xl bg-[#0A0A0A] p-4 text-center text-white">
                  <p className="text-xs font-bold text-white">
                    Quick Speed Check
                  </p>
                  <p className="mt-1 text-3xl font-black">13 × 7 = ?</p>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[91, 81, 98].map((ans) => {
                    const picked = miniArenaPick === ans;
                    const right = ans === 91;
                    return (
                      <button
                        key={ans}
                        type="button"
                        onClick={() => {
                          setMiniArenaPick(ans);
                          if (ans === 91) addXp(10);
                        }}
                        className={`rounded-xl border py-2.5 text-sm font-black transition ${
                          picked
                            ? right
                              ? "border-[#111111] bg-[#0A0A0A] text-white"
                              : "border-[#D92D20] bg-[#D92D20] text-white"
                            : "border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                        }`}
                      >
                        {ans}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-3 text-xs font-bold text-[#111111]">
                {miniArenaPick === 91
                  ? "Sahi! +10 XP added."
                  : miniArenaPick !== null
                    ? "Galat — sahi answer 91 hai!"
                    : "Tap an option to test live."}
              </p>
            </div>

            {/* Bento 4: Interactive NTA Exam Palette */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 md:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#D92D20] uppercase">
                    PYQ Papers &amp; Test Series
                  </span>
                  <Link
                    href="/pyq-papers"
                    className="text-xs font-bold text-[#111111] hover:text-[#D92D20]"
                  >
                    Open →
                  </Link>
                </div>
                <h3 className="mt-1 text-lg font-black text-[#111111]">
                  The exam screen, before the exam.
                </h3>
                <p className="mt-1 text-xs text-[#111111]">
                  Tap any number below to cycle its NTA status (Black = Answered,
                  Red = Not Answered, Purple = Review).
                </p>

                <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {miniPalette.map((st, idx) => {
                    const cls =
                      st === "answered"
                        ? "bg-[#0A0A0A] text-white border-[#111111]"
                        : st === "not_answered"
                          ? "bg-[#D92D20] text-white border-[#B91C1C]"
                          : st === "review"
                            ? "bg-purple-700 text-white border-purple-800"
                            : "bg-white text-[#111111] border-[#111111]";
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => cyclePaletteCell(idx)}
                        className={`h-9 rounded-lg border text-xs font-black transition ${cls}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-[11px] font-bold text-[#111111]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#0A0A0A]" /> Answered
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#D92D20]" /> Not Answered
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-purple-700" /> Review
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-[#111111] bg-white" />{" "}
                  Not Visited
                </span>
              </div>
            </div>

            {/* Bento 5: 5-Stage Planner Maker */}
            <div className="rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 md:col-span-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#D92D20] uppercase">
                  Planner Maker
                </span>
                <Link
                  href="/plan-focus"
                  className="text-xs font-bold text-[#111111] hover:text-[#D92D20]"
                >
                  Open →
                </Link>
              </div>
              <h3 className="mt-1 text-lg font-black text-[#111111]">
                A chapter is five stages, not one tick.
              </h3>
              <p className="mt-2 text-xs font-extrabold text-[#111111]">
                Rotational Motion ({miniStagesDone}/5)
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Theory", "DPP", "PYQs", "Revision 1", "Revision 2"].map(
                  (label, i) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() =>
                        setMiniStages((prev) =>
                          prev.map((v, idx) => (idx === i ? !v : v))
                        )
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                        miniStages[i]
                          ? "bg-[#D92D20] text-white"
                          : "border border-[#111111] bg-white text-[#111111]"
                      }`}
                    >
                      {miniStages[i] ? `✓ ${label}` : label}
                    </button>
                  )
                )}
              </div>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full border border-[#111111] bg-[#FAF7F2]">
                <div
                  className="h-full rounded-full bg-[#D92D20] transition-all"
                  style={{ width: `${(miniStagesDone / 5) * 100}%` }}
                />
              </div>
            </div>

            {/* Bento 6: Daily XP Streak */}
            <div className="rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 md:col-span-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#D92D20] uppercase">
                  Season XP &amp; Streak
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-black text-[#D92D20]">
                  <Flame className="h-4 w-4" /> {miniStreakDone}/3 (+300 XP)
                </span>
              </div>
              <h3 className="mt-1 text-lg font-black text-[#111111]">
                Three real tasks keep the streak.
              </h3>
              <div className="mt-3 space-y-2">
                {[
                  "15 PYQs or a chapter test",
                  "One 25-min focus block",
                  "A planner stage, or 3 mistakes fixed",
                ].map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      const nextVal = !miniStreakTasks[i];
                      setMiniStreakTasks((prev) =>
                        prev.map((v, idx) => (idx === i ? nextVal : v))
                      );
                      if (nextVal) addXp(20);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left text-xs font-bold transition ${
                      miniStreakTasks[i]
                        ? "border-[#111111] bg-[#0A0A0A] text-white"
                        : "border-[#111111] bg-[#FAF7F2] text-[#111111]"
                    }`}
                  >
                    <span>{miniStreakTasks[i] ? "✓" : "○"}</span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Doubt & Community Banner */}
          <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A0A0A] text-[#D92D20]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-black text-[#111111]">
                  Stuck at 1 a.m.? Buddy is awake too.
                </p>
                <p className="text-xs text-[#111111]">
                  Corner mein Floating Buddy Pet par click karo ya Community
                  mein pucho.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new Event("aaditya-open-buddy"))
                }
                className="rounded-xl bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
              >
                Ask Buddy Pet →
              </button>
              <Link
                href="/community"
                className="rounded-xl border border-[#111111] bg-white px-4 py-2 text-xs font-extrabold text-[#111111] hover:bg-[#FAF7F2]"
              >
                Open Community →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WEEKLY LEADERBOARD — 2 Columns: Left = JEE - TOP 5 THIS WEEK, Right = NEET - TOP 5 THIS WEEK */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#111111] uppercase">
            <Trophy className="h-4 w-4 text-[#D92D20]" />
            Weekly Leaderboard
          </div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[#D92D20] sm:text-3xl">
            TOP PERFORMERS THIS WEEK
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {(
            [
              {
                title: "JEE - TOP 5 THIS WEEK",
                entries: jeeBoard.slice(0, 5),
              },
              {
                title: "NEET - TOP 5 THIS WEEK",
                entries: neetBoard.slice(0, 5),
              },
            ] as { title: string; entries: TopperEntry[] }[]
          ).map((col) => {
            const podium = col.entries.slice(0, 3);
            const rest = col.entries.slice(3, 5);
            return (
              <div
                key={col.title}
                className="rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 sm:p-6"
              >
                <div className="flex items-center justify-between border-b border-[#111111] pb-3">
                  <h3 className="text-lg font-black tracking-tight text-[#D92D20] sm:text-xl">
                    {col.title}
                  </h3>
                  <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-[11px] font-extrabold text-white">
                    TOP 5
                  </span>
                </div>

                {col.entries.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] py-10 text-center text-sm font-bold text-[#111111]">
                    No Data Yet
                  </p>
                ) : (
                  <>
                    {/* Vertical Podium: #1 Gold, #2 Silver, #3 Bronze */}
                    <div className="mt-4 space-y-2.5">
                      {podium.map((entry) => {
                        const medal =
                          entry.rank === 1
                            ? {
                                label: "GOLD",
                                badge: "bg-amber-400 text-[#111111]",
                                border: "border-[#D92D20] bg-[#FAF7F2]",
                              }
                            : entry.rank === 2
                              ? {
                                  label: "SILVER",
                                  badge: "bg-[#0A0A0A] text-white",
                                  border: "border-[#111111] bg-white",
                                }
                              : {
                                  label: "BRONZE",
                                  badge: "bg-amber-700 text-white",
                                  border: "border-[#111111] bg-white",
                                };

                        return (
                          <div
                            key={entry.rank}
                            className={`flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 ${medal.border}`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${medal.badge}`}
                              >
                                #{entry.rank}
                              </span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-black text-[#111111]">
                                    {entry.name}
                                  </p>
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[9px] font-black ${medal.badge}`}
                                  >
                                    {medal.label}
                                  </span>
                                </div>
                                <p className="text-[11px] font-semibold text-[#111111]">
                                  {entry.city} • {entry.score}
                                </p>
                              </div>
                            </div>

                            <span className="shrink-0 text-sm font-black text-[#D92D20]">
                              {entry.percentile}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {rest.length > 0 && (
                      <div className="mt-3 divide-y divide-[#111111] rounded-xl border border-[#111111] bg-white">
                        {rest.map((entry) => (
                          <div
                            key={entry.rank}
                            className="flex items-center justify-between px-4 py-3 text-sm"
                          >
                            <div className="flex items-center gap-3">
                              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0A0A0A] text-xs font-black text-white">
                                #{entry.rank}
                              </span>
                              <span className="font-extrabold text-[#111111]">
                                {entry.name}
                              </span>
                            </div>
                            <span className="font-black text-[#D92D20]">
                              {entry.percentile}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C]"
          >
            View Full Leaderboard &gt;
          </Link>
        </div>
      </section>

      {/* 4. LATEST UPLOADS — Shuru me Khali, Sirf Filter [ All ] [ JEE ] [ NEET ] */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#111111] uppercase">
              <Flame className="h-4 w-4 text-[#D92D20]" />
              Fresh Practice Sets
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-[#D92D20] sm:text-3xl">
              LATEST UPLOADS
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {uploadFilters.map((tab) => {
              const active = uploadFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setUploadFilter(tab)}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                    active
                      ? "bg-[#D92D20] text-white shadow-sm"
                      : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rule 1-4: Initial state -> koi test card nahi, sirf prompt box */}
        {uploadFilter === null && (
          <div className="mt-6 rounded-2xl border border-[#111111] bg-white p-8 text-center shadow-md shadow-black/5">
            <p className="text-base font-black text-[#D92D20] sm:text-lg">
              JEE ya NEET chuno, fir Latest Test dikhenge
            </p>
            <p className="mt-1 text-xs font-semibold text-[#111111]">
              Upar [ All ], [ JEE ] ya [ NEET ] par click karein.
            </p>
          </div>
        )}

        {/* All click hone par JEE aur NEET ka 2 Box */}
        {uploadFilter === "All" && (
          <div className="mt-6 space-y-4">
            <div className="grid gap-5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setUploadFilter("JEE")}
                className="relative flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 text-left shadow-md shadow-black/5 transition hover:-translate-y-0.5 hover:border-[#D92D20] hover:shadow-lg"
              >
                <span className="absolute top-4 right-4 rounded-full bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white">
                  {jeeTests.length} Tests
                </span>
                <div>
                  <span className="rounded-lg bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
                    EXAM
                  </span>
                  <h3 className="mt-3 text-2xl font-black text-[#D92D20]">
                    JEE
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#111111]">
                    Physics, Chemistry &amp; Maths live tests dekho.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-extrabold text-[#111111]">
                  Open JEE Live Tests →
                </span>
              </button>

              <button
                type="button"
                onClick={() => setUploadFilter("NEET")}
                className="relative flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 text-left shadow-md shadow-black/5 transition hover:-translate-y-0.5 hover:border-[#D92D20] hover:shadow-lg"
              >
                <span className="absolute top-4 right-4 rounded-full bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white">
                  {neetTests.length} Tests
                </span>
                <div>
                  <span className="rounded-lg bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
                    EXAM
                  </span>
                  <h3 className="mt-3 text-2xl font-black text-[#D92D20]">
                    NEET
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#111111]">
                    Biology, Physics &amp; Chemistry live tests dekho.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-extrabold text-[#111111]">
                  Open NEET Live Tests →
                </span>
              </button>
            </div>
          </div>
        )}

        {/* JEE ya NEET click hone ke BAAD hi uske real Admin-created Tests dikhenge */}
        {(uploadFilter === "JEE" || uploadFilter === "NEET") &&
          (filteredUploads.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#111111] bg-white p-8 text-center text-sm font-bold text-[#111111]">
              Abhi koi Test Live nahi hai, Jaldi Aayega
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredUploads.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5 transition hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
                        {item.exam} • {item.paperType ?? "Mock"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#111111]">
                        <Clock className="h-3.5 w-3.5 text-[#D92D20]" />
                        {Math.round(item.durationSeconds / 60)} Min
                      </span>
                    </div>

                    <h3 className="mt-3.5 text-lg font-extrabold text-[#D92D20]">
                      {item.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-[#111111]">
                      <span className="rounded-md border border-[#111111] bg-[#FAF7F2] px-2.5 py-1">
                        {item.difficulty}
                      </span>
                      <span className="rounded-md border border-[#111111] bg-[#FAF7F2] px-2.5 py-1">
                        {item.totalQuestions} Questions
                      </span>
                      <span className="rounded-md border border-[#111111] bg-[#FAF7F2] px-2.5 py-1">
                        {item.totalMarks} Marks
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/exam/${item.id}`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D92D20] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Start Test
                  </Link>
                </article>
              ))}
            </div>
          ))}
      </section>

      {/* NOTES LIBRARY (3 BOOKS) + TESTING BEATS RE-READING */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* 3 Books Showcase */}
          <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-7">
            <p className="text-xs font-extrabold text-[#D92D20] uppercase">
              Notes Library
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#D92D20]">
              3 Subject Books. Tap to Read Free.
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {NOTES_LIBRARY_BOOKS.map((book) => (
                <Link
                  key={book.id}
                  href="/learn"
                  className="group flex overflow-hidden rounded-xl border border-[#111111] bg-[#0A0A0A] text-white shadow-md transition hover:-translate-y-1"
                >
                  <div className="w-2.5 shrink-0 bg-[#D92D20]" />
                  <div className="p-4">
                    <span className="text-[10px] font-extrabold text-[#D92D20] uppercase">
                      {book.subject}
                    </span>
                    <p className="mt-1 text-sm font-black text-white">
                      {book.title}
                    </p>
                    <p className="mt-3 text-[11px] font-semibold text-white">
                      {book.chaptersCount} Chapters • {book.pagesCount} Pages
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Testing Beats Re-Reading Case Study */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-5">
            <div>
              <p className="text-xs font-extrabold text-[#111111] uppercase">
                Why Mocks Work
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#D92D20]">
                Testing beats re-reading.
              </h2>
              <p className="mt-1 text-xs text-[#111111]">
                Har Aaditya Prime test ke baad Test IQ report aapko batata hai
                next kya fix karna hai.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-extrabold text-[#111111]">
                    <span>Practised with tests</span>
                    <span className="text-[#D92D20]">61%</span>
                  </div>
                  <div className="mt-1.5 h-3 w-full rounded-full border border-[#111111] bg-[#FAF7F2]">
                    <div className="h-full w-[61%] rounded-full bg-[#D92D20]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-extrabold text-[#111111]">
                    <span>Only re-read</span>
                    <span>40%</span>
                  </div>
                  <div className="mt-1.5 h-3 w-full rounded-full border border-[#111111] bg-[#FAF7F2]">
                    <div className="h-full w-[40%] rounded-full bg-[#0A0A0A]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[#D92D20] bg-red-50 px-3.5 py-2.5 text-xs font-extrabold text-[#D92D20]">
              +21 points more remembered from the same study time.
            </div>
          </div>
        </div>
      </section>

      {/* COMPARISON TABLE: Other Test Series vs Aaditya Prime */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-black text-[#D92D20] sm:text-3xl">
          Other Test Series vs Aaditya Prime
        </h2>
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#111111] bg-white shadow-md shadow-black/5">
          <div className="grid grid-cols-2 border-b border-[#111111] bg-[#0A0A0A] px-5 py-3 text-xs font-black text-white sm:text-sm">
            <span>Other Platforms</span>
            <span className="text-[#D92D20]">Aaditya Prime</span>
          </div>
          {[
            ["Marks only after submit", "Test IQ + Weak Chapters + Rank Report"],
            ["Random low-quality questions", "Curated NTA Level & Real PYQs"],
            ["Custom cluttered test app", "Exact NTA CBT Screen + Palette"],
            ["Keep your own mistake notebook", "Auto Mistakes Journal built-in"],
            ["Expensive bundled courses", "Free ₹0 start + transparent ₹749–₹2499 plans"],
          ].map(([left, right], i) => (
            <div
              key={i}
              className="grid grid-cols-2 gap-4 border-b border-[#111111] px-5 py-3.5 text-xs last:border-b-0 sm:text-sm"
            >
              <span className="flex items-center gap-2 font-medium text-[#111111]">
                <X className="h-4 w-4 shrink-0 text-[#111111]" />
                {left}
              </span>
              <span className="flex items-center gap-2 font-extrabold text-[#111111]">
                <Check className="h-4 w-4 shrink-0 text-[#D92D20]" />
                {right}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING PREVIEW: 4 Cards */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold text-[#111111] uppercase">
              Pricing
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#D92D20] sm:text-3xl">
              Most of it is free. Plans start at ₹0.
            </h2>
          </div>
          <Link
            href="/pricing"
            className="text-xs font-extrabold text-[#D92D20] hover:underline sm:text-sm"
          >
            See Full Plans →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {siteData.plans.map((p) => (
            <Link
              key={p.id}
              href={p.priceNumber === 0 ? "/tests" : "/pricing"}
              className={`rounded-2xl border bg-white p-5 shadow-md shadow-black/5 transition hover:-translate-y-0.5 hover:shadow-lg ${
                p.badge ? "border-2 border-[#D92D20]" : "border-[#111111]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-black text-[#D92D20]">
                  {p.name}
                </span>
                {p.badge && (
                  <span className="rounded-full bg-[#D92D20] px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {p.badge}
                  </span>
                )}
              </div>
              <p className="mt-2 text-3xl font-black text-[#111111]">
                {p.price}
              </p>
              <p className="mt-1 text-xs font-medium text-[#111111]">
                {p.description}
              </p>
              <span className="mt-4 inline-block rounded-lg bg-[#D92D20] px-3 py-1.5 text-xs font-extrabold text-white">
                Explore →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ ACCORDION: Before you sign up. */}
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-xs font-extrabold text-[#111111] uppercase">
          Questions
        </p>
        <h2 className="mt-1 text-2xl font-black text-[#D92D20] sm:text-3xl">
          Before you sign up.
        </h2>

        <div className="mt-5 divide-y divide-[#111111] rounded-2xl border border-[#111111] bg-white shadow-md shadow-black/5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-extrabold text-[#111111] sm:text-base">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#D92D20] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs leading-relaxed text-[#111111] sm:text-sm">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#111111] bg-white p-8 text-[#111111] shadow-xl sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-black text-[#111111] sm:text-4xl">
              Abhi Se Shuru Kar.{" "}
              <span className="text-[#D92D20]">Topper Ban.</span>
            </h2>
            <p className="mt-2 text-sm text-[#111111]">
              Free account banao (Naam + Phone), aaj ka chapter pick karo aur
              pehla mock test shuru karo.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tests"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-7 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
            >
              Start free →
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-[#111111] bg-white px-6 py-3.5 text-sm font-bold text-[#111111] transition hover:bg-[#FAF7F2]"
            >
              <Zap className="h-4 w-4 text-[#D92D20]" />
              Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
