"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, Flame, Play, RotateCcw, Trophy, Zap } from "lucide-react";
import { MIND_ARENA_QUESTIONS } from "@/data/learnData";
import {
  addXp,
  claimDailyStreakXp,
  getXpState,
  type XpState,
} from "@/lib/progressStore";
import { getCurrentUser } from "@/lib/userStore";

interface RealXpRow {
  rank: number;
  name: string;
  studentClass: string;
  xp: number;
  streak: number;
  plan: string;
}

export function PlayCompeteClient() {
  const [xpState, setXpState] = useState<XpState>({
    xp: 0,
    streakDays: 0,
    lastClaimDate: null,
    quizzesPlayed: 0,
    focusMinutes: 0,
  });
  const [userName, setUserName] = useState<string>("Guest");
  const [claimFeedback, setClaimFeedback] = useState<string | null>(null);
  const [xpRows, setXpRows] = useState<RealXpRow[]>([]);

  // Mind Arena 10-sec quiz state
  const [quizActive, setQuizActive] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);

  useEffect(() => {
    setXpState(getXpState());
    const u = getCurrentUser();
    if (u?.name) setUserName(u.name);
    void fetch("/api/leaderboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { xpLeaderboard?: RealXpRow[] }) => {
        setXpRows(d.xpLeaderboard ?? []);
      })
      .catch(() => undefined);
  }, []);

  const currentQuestion = MIND_ARENA_QUESTIONS[qIndex];

  const advanceQuestion = useCallback(() => {
    if (qIndex + 1 >= MIND_ARENA_QUESTIONS.length) {
      setQuizActive(false);
      setQuizFinished(true);
      const next = addXp(0, { quizPlayed: true });
      setXpState(next);
    } else {
      setQIndex((i) => i + 1);
      setTimeLeft(10);
      setSelectedOpt(null);
    }
  }, [qIndex]);

  useEffect(() => {
    if (!quizActive || selectedOpt !== null) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [quizActive, selectedOpt, qIndex]);

  useEffect(() => {
    if (quizActive && timeLeft === 0 && selectedOpt === null) {
      const t = setTimeout(() => {
        advanceQuestion();
      }, 700);
      return () => clearTimeout(t);
    }
  }, [quizActive, timeLeft, selectedOpt, advanceQuestion]);

  const startQuiz = () => {
    setQuizActive(true);
    setQuizFinished(false);
    setQIndex(0);
    setTimeLeft(10);
    setSelectedOpt(null);
    setScore(0);
    setEarnedXp(0);
  };

  const handleAnswer = (optIdx: number) => {
    if (!quizActive || selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
      setEarnedXp((x) => x + 25);
      setXpState(addXp(25));
    }
    setTimeout(() => {
      advanceQuestion();
    }, 850);
  };

  const handleClaimDaily = () => {
    const { state, claimedNow } = claimDailyStreakXp();
    setXpState(state);
    setClaimFeedback(
      claimedNow
        ? "Daily Streak +50 XP Claimed! Kal phir padhna!"
        : "Aaj ka Daily +50 XP pehle hi claim ho chuka hai."
    );
  };

  const today = new Date().toISOString().slice(0, 10);
  const alreadyClaimedToday = xpState.lastClaimDate === today;
  const optionLabels = ["A", "B", "C", "D"] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Banner + XP / Streak System */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
              Aaditya Prime • Gamified Prep
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
              PLAY &amp; COMPETE
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-white sm:text-base">
              Mind Arena 10-Second Quick Quiz khelo, roz padhne par Streak &amp;
              XP kamao!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#111111] bg-white p-3.5 text-center text-[#111111]">
              <Zap className="mx-auto h-5 w-5 text-[#D92D20]" />
              <p className="mt-1 text-xl font-black text-[#111111]">
                {xpState.xp}
              </p>
              <p className="text-[11px] font-bold text-[#111111]">TOTAL XP</p>
            </div>

            <div className="rounded-xl border border-[#111111] bg-white p-3.5 text-center text-[#111111]">
              <Flame className="mx-auto h-5 w-5 text-[#D92D20]" />
              <p className="mt-1 text-xl font-black text-[#111111]">
                Day {xpState.streakDays}
              </p>
              <p className="text-[11px] font-bold text-[#111111]">STREAK</p>
            </div>

            <button
              type="button"
              onClick={handleClaimDaily}
              className={`rounded-xl p-3 text-center text-xs font-extrabold transition ${
                alreadyClaimedToday
                  ? "border border-[#111111] bg-white text-[#111111]"
                  : "bg-[#D92D20] text-white hover:bg-[#B91C1C]"
              }`}
            >
              <Award className="mx-auto h-5 w-5" />
              <span className="mt-1 block">
                {alreadyClaimedToday ? "Claimed" : "Claim +50 XP"}
              </span>
            </button>
          </div>
        </div>

        {claimFeedback && (
          <p className="mt-4 rounded-xl border border-[#D92D20] bg-white px-4 py-2 text-xs font-bold text-[#D92D20]">
            {claimFeedback}
          </p>
        )}
      </div>

      {/* Main Split: Mind Arena + Real XP Leaderboard */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* 1. MIND ARENA */}
        <section className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-4">
            <div>
              <h2 className="text-xl font-black text-[#D92D20]">
                Mind Arena — 10 Sec Quick Quiz
              </h2>
              <p className="text-xs text-[#111111] sm:text-sm">
                Har sahi answer par +25 XP! 10 second mein jawab do.
              </p>
            </div>
            <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
              {MIND_ARENA_QUESTIONS.length} Rapid Qs
            </span>
          </div>

          {!quizActive && !quizFinished && (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0A0A0A] text-[#D92D20]">
                <Zap className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-xl font-black text-[#111111]">
                Ready for 10-Second Speed Challenge?
              </h3>
              <p className="mt-1.5 text-sm text-[#111111]">
                Physics, Chemistry aur Maths ke 6 rapid-fire questions.
              </p>
              <button
                type="button"
                onClick={startQuiz}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#B91C1C]"
              >
                <Play className="h-4 w-4" />
                Start Mind Arena
              </button>
            </div>
          )}

          {quizActive && currentQuestion && (
            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
                  Q{qIndex + 1}/{MIND_ARENA_QUESTIONS.length} •{" "}
                  {currentQuestion.subject}
                </span>

                <span
                  className={`rounded-xl px-4 py-1.5 font-mono text-sm font-black ${
                    timeLeft <= 3
                      ? "bg-[#D92D20] text-white"
                      : "border border-[#111111] bg-[#FAF7F2] text-[#111111]"
                  }`}
                >
                  {timeLeft}s
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full border border-[#111111] bg-[#FAF7F2]">
                <div
                  className="h-full rounded-full bg-[#D92D20] transition-all duration-300"
                  style={{ width: `${(timeLeft / 10) * 100}%` }}
                />
              </div>

              <p className="mt-5 text-base font-extrabold text-[#111111] sm:text-lg">
                {currentQuestion.question}
              </p>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {currentQuestion.options.map((opt, idx) => {
                  const isPicked = selectedOpt === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let cls =
                    "border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]";
                  if (selectedOpt !== null) {
                    if (isCorrect) {
                      cls = "border-[#111111] bg-[#0A0A0A] text-white";
                    } else if (isPicked) {
                      cls = "border-[#D92D20] bg-[#D92D20] text-white";
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => handleAnswer(idx)}
                      className={`flex items-center gap-2.5 rounded-xl border-2 px-4 py-3 text-left text-sm font-bold transition ${cls}`}
                    >
                      <span className="font-black">{optionLabels[idx]}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {quizFinished && (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D92D20] text-white">
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-2xl font-black text-[#D92D20]">
                Arena Complete!
              </h3>
              <p className="mt-1 text-base font-extrabold text-[#111111]">
                Score: {score} / {MIND_ARENA_QUESTIONS.length} • +{earnedXp} XP
                Earned
              </p>
              <button
                type="button"
                onClick={startQuiz}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
            </div>
          )}
        </section>

        {/* 2. REAL XP LEADERBOARD */}
        <section className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#111111] pb-4">
            <h2 className="flex items-center gap-2 text-xl font-black text-[#D92D20]">
              <Trophy className="h-5 w-5" />
              XP Leaderboard
            </h2>
            <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
              Real Rank
            </span>
          </div>

          {xpRows.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] p-6 text-center">
              <p className="text-sm font-bold text-[#111111]">No Data Yet</p>
              <p className="mt-1 text-xs text-[#111111]">
                You ({userName}): {xpState.xp} XP • Login karke tests do aur
                leaderboard join karo!
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {xpRows.map((row) => (
                <div
                  key={`${row.rank}-${row.name}`}
                  className="flex items-center justify-between rounded-xl border border-[#111111] bg-white px-3.5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black ${
                        row.rank <= 3
                          ? "bg-[#D92D20] text-white"
                          : "bg-[#0A0A0A] text-white"
                      }`}
                    >
                      #{row.rank}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">
                        {row.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#111111]">
                        Class {row.studentClass} • {row.streak} Day Streak
                      </p>
                    </div>
                  </div>

                  <span className="text-sm font-black text-[#D92D20]">
                    {row.xp} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
