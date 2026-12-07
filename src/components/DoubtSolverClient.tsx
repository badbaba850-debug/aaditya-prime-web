"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Bot } from "lucide-react";

export function DoubtSolverClient() {
  useEffect(() => {
    window.dispatchEvent(new Event("aaditya-open-buddy"));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-8 text-center text-white shadow-xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D92D20] text-white">
          <Bot className="h-7 w-7" />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
          <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          Floating Buddy Pet Assistant
        </div>
        <h1 className="mt-3 text-2xl font-black text-[#D92D20] sm:text-3xl">
          Hi! Main Buddy hu - Har Page Par Available!
        </h1>
        <p className="mt-2 text-sm text-white">
          Purana AI Doubt Solver ab aapke screen ke corner mein cute Floating
          Robot Pet &ldquo;Buddy&rdquo; ban chuka hai — Photo, Voice, Formula
          aur Notes ke saath Gemini se instant jawab pao.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new Event("aaditya-open-buddy"))
            }
            className="rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
          >
            Open Buddy Chat Now
          </button>
          <Link
            href="/"
            className="rounded-xl border border-white bg-white px-6 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#FAF7F2]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
