"use client";

import { useEffect, useState } from "react";
import {
  BookMarked,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { fetchPublicSiteData } from "@/lib/adminStore";
import { formatTimer } from "@/lib/examUtils";
import {
  addManualMistake,
  addXp,
  deleteManualMistake,
  getAllMistakesJournal,
  getChapterStages,
  getPlannerTasks,
  savePlannerTasks,
  toggleChapterStage,
  toggleRevisedMistake,
  type ChapterStageKey,
  type ChapterStageProgress,
  type MistakeEntry,
  type PlannerTask,
} from "@/lib/progressStore";
import type { SubjectName } from "@/types/test";

export function PlanFocusClient() {
  // Planner State
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [newSubject, setNewSubject] = useState<SubjectName>("Physics");
  const [newTopic, setNewTopic] = useState("");
  const [newMinutes, setNewMinutes] = useState(45);

  // Focus Mode Timer State
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusRewardMsg, setFocusRewardMsg] = useState<string | null>(null);

  // Mistakes Journal State
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [mSubject, setMSubject] = useState<SubjectName>("Physics");
  const [mTopic, setMTopic] = useState("");
  const [mQuestion, setMQuestion] = useState("");
  const [mWrong, setMWrong] = useState("");
  const [mCorrect, setMCorrect] = useState("");
  const [mNote, setMNote] = useState("");

  // Chapter 5-Stage Tracker
  const [chapterStages, setChapterStages] = useState<ChapterStageProgress[]>(
    []
  );

  // Distraction-Free YouTube Mode
  const [ytInput, setYtInput] = useState("");
  const [ytEmbedId, setYtEmbedId] = useState<string | null>(null);

  useEffect(() => {
    setTasks(getPlannerTasks());
    setChapterStages(getChapterStages());
    void fetchPublicSiteData().then((d) => {
      setMistakes(getAllMistakesJournal(d.activeTests));
    });
  }, []);

  useEffect(() => {
    if (!focusRunning) return;
    const id = setInterval(() => {
      setFocusSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [focusRunning]);

  useEffect(() => {
    if (focusRunning && focusSecondsLeft === 0) {
      setFocusRunning(false);
      addXp(30, { focusMinutes: presetMinutes });
      setFocusRewardMsg(
        `Focus session complete! +30 XP aur ${presetMinutes} min log ho gaye.`
      );
    }
  }, [focusRunning, focusSecondsLeft, presetMinutes]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    const item: PlannerTask = {
      id: `plan-${Date.now()}`,
      subject: newSubject,
      topic: newTopic.trim(),
      targetMinutes: Math.max(5, Number(newMinutes) || 30),
      done: false,
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...tasks];
    setTasks(next);
    savePlannerTasks(next);
    setNewTopic("");
  };

  const toggleTask = (id: string) => {
    const next = tasks.map((t) => {
      if (t.id !== id) return t;
      if (!t.done) addXp(15);
      return { ...t, done: !t.done };
    });
    setTasks(next);
    savePlannerTasks(next);
  };

  const removeTask = (id: string) => {
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    savePlannerTasks(next);
  };

  const selectPreset = (mins: number) => {
    setFocusRunning(false);
    setFocusRewardMsg(null);
    setPresetMinutes(mins);
    setFocusSecondsLeft(mins * 60);
  };

  const handleAddMistake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mQuestion.trim() || !mCorrect.trim()) return;
    addManualMistake({
      subject: mSubject,
      topic: mTopic.trim() || "Revision Note",
      questionText: mQuestion.trim(),
      yourAnswer: mWrong.trim() || "Forgot / Wrong",
      correctAnswer: mCorrect.trim(),
      explanation: mNote.trim() || "Saved in Mistakes Journal for revision.",
    });
    setMistakes(getAllMistakesJournal());
    setMTopic("");
    setMQuestion("");
    setMWrong("");
    setMCorrect("");
    setMNote("");
  };

  const handleToggleRevised = (id: string) => {
    toggleRevisedMistake(id);
    setMistakes(getAllMistakesJournal());
  };

  const handleDeleteManual = (id: string) => {
    deleteManualMistake(id);
    setMistakes(getAllMistakesJournal());
  };

  const doneCount = tasks.filter((t) => t.done).length;
  const progressPct =
    tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Hero Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
          <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          Aaditya Prime • Discipline Engine
        </div>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
          PLAN &amp; FOCUS
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white sm:text-base">
          Roz ka Study Plan banao, Focus Mode Timer se distraction-free padhai
          karo, aur apne galat questions Mistakes Journal mein save rakho.
        </p>
      </div>

      {/* Top Row: Planner Maker + Focus Mode Timer */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* 1. PLANNER MAKER */}
        <section className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xl font-black text-[#D92D20]">
              <CalendarCheck2 className="h-5 w-5" />
              Planner Maker (Roz ka Plan)
            </h2>
            <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
              {doneCount} / {tasks.length} Done ({progressPct}%)
            </span>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-[#111111] bg-[#FAF7F2]">
            <div
              className="h-full rounded-full bg-[#D92D20] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <form
            onSubmit={handleAddTask}
            className="mt-5 grid gap-2.5 sm:grid-cols-12"
          >
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value as SubjectName)}
              className="rounded-xl border border-[#111111] bg-white px-3 py-2.5 text-xs font-bold text-[#111111] sm:col-span-3"
            >
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Maths">Maths</option>
              <option value="Biology">Biology</option>
            </select>
            <input
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Aaj ka target topic likho..."
              className="rounded-xl border border-[#111111] bg-white px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder:text-[#111111] sm:col-span-5"
            />
            <input
              type="number"
              min={5}
              max={240}
              value={newMinutes}
              onChange={(e) => setNewMinutes(Number(e.target.value))}
              className="rounded-xl border border-[#111111] bg-white px-3 py-2.5 text-sm font-bold text-[#111111] sm:col-span-2"
              title="Minutes"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#D92D20] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#B91C1C] sm:col-span-2"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          <div className="mt-5 space-y-2.5">
            {tasks.length === 0 ? (
              <p className="py-6 text-center text-sm font-medium text-[#111111]">
                Abhi koi task nahi hai. Upar se aaj ka plan add karo!
              </p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-black ${
                        task.done
                          ? "border-[#111111] bg-[#0A0A0A] text-white"
                          : "border-[#111111] bg-white text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <div>
                      <p
                        className={`text-sm font-bold text-[#111111] ${
                          task.done ? "line-through opacity-75" : ""
                        }`}
                      >
                        {task.topic}
                      </p>
                      <p className="text-[11px] font-bold text-[#111111]">
                        {task.subject} • {task.targetMinutes} mins
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => removeTask(task.id)}
                    className="rounded-lg p-1.5 text-[#111111] transition hover:bg-red-50 hover:text-[#D92D20]"
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 2. FOCUS MODE TIMER */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-5">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-[#D92D20]">
              <Clock className="h-5 w-5" />
              Focus Mode Timer
            </h2>
            <p className="mt-1 text-xs text-[#111111] sm:text-sm">
              Deep study session complete karne par +30 XP milte hain.
            </p>

            {/* Preset Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              {[15, 25, 45, 60].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => selectPreset(mins)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    presetMinutes === mins
                      ? "bg-[#D92D20] text-white"
                      : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                  }`}
                >
                  {mins} Min
                </button>
              ))}
            </div>

            {/* Big Circular Ring Timer Display */}
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#111111] bg-[#0A0A0A] py-6 text-center text-white">
              {(() => {
                const totalSec = Math.max(1, presetMinutes * 60);
                const pct = focusSecondsLeft / totalSec;
                const radius = 56;
                const circumference = 2 * Math.PI * radius;
                const offset = circumference * (1 - pct);
                return (
                  <div className="relative flex h-36 w-36 items-center justify-center">
                    <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132">
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        stroke="#262626"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        stroke="#D92D20"
                        strokeWidth="8"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <p className="font-mono text-2xl font-black text-white">
                        {formatTimer(focusSecondsLeft)}
                      </p>
                      <p className="text-[10px] font-bold tracking-widest text-[#D92D20] uppercase">
                        {focusRunning ? "Running" : "Ready"}
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>

            {focusRewardMsg && (
              <p className="mt-3 rounded-xl border border-[#111111] bg-[#0A0A0A] px-3.5 py-2.5 text-xs font-bold text-white">
                {focusRewardMsg}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFocusRewardMsg(null);
                setFocusRunning((r) => !r);
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D92D20] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
            >
              {focusRunning ? (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Start Focus
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => selectPreset(presetMinutes)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#111111] bg-white px-4 py-3 text-sm font-extrabold text-[#111111] transition hover:bg-[#FAF7F2]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </section>
      </div>

      {/* 2.5. 5-STAGE CHAPTER TRACKER + DISTRACTION-FREE MODE */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-7">
          <h2 className="text-xl font-black text-[#D92D20]">
            5-Stage Chapter Mastery Tracker
          </h2>
          <p className="mt-1 text-xs text-[#111111] sm:text-sm">
            Har chapter 5 stages mein complete hota hai — tap karke mark karo
            (+10 XP per stage).
          </p>

          <div className="mt-5 space-y-3">
            {chapterStages.map((item) => {
              const stageDefs: { key: ChapterStageKey; label: string }[] = [
                { key: "theory", label: "Theory" },
                { key: "dpp", label: "DPP" },
                { key: "pyqs", label: "PYQs" },
                { key: "rev1", label: "Revision 1" },
                { key: "rev2", label: "Revision 2" },
              ];
              const completed = stageDefs.filter(
                (s) => item.stages[s.key]
              ).length;
              return (
                <div
                  key={item.chapter}
                  className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="rounded bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        {item.subject}
                      </span>
                      <p className="mt-1 text-sm font-extrabold text-[#111111]">
                        {item.chapter}
                      </p>
                    </div>
                    <span className="text-xs font-black text-[#D92D20]">
                      {completed}/5 Stages
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {stageDefs.map((s) => {
                      const done = item.stages[s.key];
                      return (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() =>
                            setChapterStages(
                              toggleChapterStage(item.chapter, s.key)
                            )
                          }
                          className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                            done
                              ? "bg-[#D92D20] text-white"
                              : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                          }`}
                        >
                          {done ? `✓ ${s.label}` : s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Distraction-Free Lecture Player */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-5">
          <div>
            <h2 className="text-xl font-black text-[#D92D20]">
              Distraction-Free Study Mode
            </h2>
            <p className="mt-1 text-xs text-[#111111] sm:text-sm">
              Koi bhi YouTube One-Shot link paste karo aur bina sidebar
              distractions ke padho.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const match = ytInput.match(
                  /(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/
                );
                setYtEmbedId(match ? match[1] : null);
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={ytInput}
                onChange={(e) => setYtInput(e.target.value)}
                placeholder="Paste YouTube lecture link..."
                className="flex-1 rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
              >
                Load
              </button>
            </form>

            {ytEmbedId ? (
              <div className="mt-4 aspect-video overflow-hidden rounded-xl border border-[#111111] bg-[#0A0A0A]">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${ytEmbedId}?rel=0`}
                  title="Distraction Free Study Lecture"
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="mt-4 flex aspect-video items-center justify-center rounded-xl border border-dashed border-[#111111] bg-[#FAF7F2] p-4 text-center text-xs font-semibold text-[#111111]">
                YouTube link paste karke &ldquo;Load&rdquo; dabao — clean player
                yahin khul jayega.
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 3. MISTAKES JOURNAL (Galat Question Save ho) */}
      <section className="mt-8 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-[#D92D20]">
              <BookMarked className="h-5 w-5" />
              Mistakes Journal (Galat Question Save)
            </h2>
            <p className="text-xs text-[#111111] sm:text-sm">
              Mock tests mein galat hue questions automatically yahan save
              hote hain, ya aap khud bhi add kar sakte hain.
            </p>
          </div>
          <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 text-xs font-extrabold text-white">
            {mistakes.length} Saved Mistakes
          </span>
        </div>

        {/* Manual Mistake Entry Form */}
        <form
          onSubmit={handleAddMistake}
          className="mt-5 grid gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <select
            value={mSubject}
            onChange={(e) => setMSubject(e.target.value as SubjectName)}
            className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111]"
          >
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Maths">Maths</option>
            <option value="Biology">Biology</option>
          </select>
          <input
            type="text"
            value={mTopic}
            onChange={(e) => setMTopic(e.target.value)}
            placeholder="Chapter / Topic (e.g. Optics)"
            className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
          />
          <input
            type="text"
            value={mWrong}
            onChange={(e) => setMWrong(e.target.value)}
            placeholder="Aapka Galat Answer"
            className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
          />
          <input
            type="text"
            value={mQuestion}
            onChange={(e) => setMQuestion(e.target.value)}
            placeholder="Question likho"
            className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111] sm:col-span-2"
          />
          <input
            type="text"
            value={mCorrect}
            onChange={(e) => setMCorrect(e.target.value)}
            placeholder="Sahi Answer"
            className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
          />
          <input
            type="text"
            value={mNote}
            onChange={(e) => setMNote(e.target.value)}
            placeholder="Concept / Trick note (optional)"
            className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111] sm:col-span-2"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#B91C1C]"
          >
            + Save to Mistakes Journal
          </button>
        </form>

        {/* Mistakes List */}
        <div className="mt-6 space-y-3">
          {mistakes.length === 0 ? (
            <p className="rounded-xl border border-[#111111] bg-[#FAF7F2] py-8 text-center text-sm font-semibold text-[#111111]">
              Abhi koi galat question saved nahi hai. Mock test attempt karo ya
              upar se manually add karo!
            </p>
          ) : (
            mistakes.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[#111111] bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#0A0A0A] px-2.5 py-0.5 text-xs font-extrabold text-white">
                      {m.subject}
                    </span>
                    <span className="text-xs font-bold text-[#111111]">
                      {m.topic}
                    </span>
                    <span className="rounded-md border border-[#111111] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-bold text-[#111111]">
                      {m.source}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRevised(m.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                        m.revised
                          ? "bg-[#0A0A0A] text-white"
                          : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {m.revised ? "Revised" : "Mark Revised"}
                    </button>

                    {m.source === "Manual" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteManual(m.id)}
                        className="rounded-lg p-1.5 text-[#111111] hover:bg-red-50 hover:text-[#D92D20]"
                        aria-label="Delete mistake"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-2.5 text-sm font-bold text-[#111111]">
                  {m.questionText}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-bold">
                  <span className="rounded-md border border-[#D92D20] bg-red-50 px-2.5 py-1 text-[#D92D20]">
                    ✗ Galat: {m.yourAnswer}
                  </span>
                  <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-white">
                    ✓ Sahi: {m.correctAnswer}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#111111]">
                  <span className="font-extrabold text-[#D92D20]">Note: </span>
                  {m.explanation}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
