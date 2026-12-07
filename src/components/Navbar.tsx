"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Flame,
  Menu,
  User,
  X,
  Zap,
} from "lucide-react";
import { fetchPublicSiteData } from "@/lib/adminStore";
import {
  claimDailyStreakXp,
  getXpState,
  type XpState,
} from "@/lib/progressStore";
import { getCurrentUser, type StudentUser } from "@/lib/userStore";
import type { SiteSettings } from "@/types/test";
import { BrandLogo } from "./BrandLogo";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [xpPopoverOpen, setXpPopoverOpen] = useState(false);
  const [xpNotice, setXpNotice] = useState<string | null>(null);
  const [user, setUser] = useState<StudentUser | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [xpState, setXpState] = useState<XpState>({
    xp: 0,
    streakDays: 0,
    lastClaimDate: null,
    quizzesPlayed: 0,
    focusMinutes: 0,
  });

  useEffect(() => {
    let active = true;
    const sync = () => {
      if (!active) return;
      setUser(getCurrentUser());
      setXpState(getXpState());
    };
    const syncSite = () => {
      void fetchPublicSiteData().then((d) => {
        if (active) setSiteSettings(d.settings);
      });
    };
    const scheduleSync = () => {
      queueMicrotask(sync);
    };
    sync();
    syncSite();
    window.addEventListener("aaditya-user-changed", scheduleSync);
    window.addEventListener("aaditya-xp-changed", scheduleSync);
    window.addEventListener("aaditya-site-changed", syncSite);
    window.addEventListener("storage", scheduleSync);
    return () => {
      active = false;
      window.removeEventListener("aaditya-user-changed", scheduleSync);
      window.removeEventListener("aaditya-xp-changed", scheduleSync);
      window.removeEventListener("aaditya-site-changed", syncSite);
      window.removeEventListener("storage", scheduleSync);
    };
  }, [pathname]);

  // Hide global navbar inside active CBT Exam screen to match real NTA full-screen interface
  if (pathname?.startsWith("/exam/")) {
    return null;
  }

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/tests", label: "Tests" },
    { href: "/pyq-papers", label: "PYQs" },
    { href: "/priority-map", label: "Priority" },
    { href: "/ncert-mapping", label: "NCERT" },
    { href: "/plan-focus", label: "Plan" },
    { href: "/community", label: "Community" },
    { href: "/play", label: "Play" },
  ];

  const today = new Date().toISOString().slice(0, 10);
  const claimedToday = xpState.lastClaimDate === today;

  const handleClaimDaily = () => {
    const { state, claimedNow } = claimDailyStreakXp();
    setXpState(state);
    setXpNotice(
      claimedNow
        ? "+50 XP claimed! Streak badh gaya."
        : "Aaj ka +50 XP pehle hi claim ho chuka hai."
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#111111] bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <BrandLogo
          href="/"
          compact
          brandName={siteSettings?.brandName}
          logoLetter={siteSettings?.logoLetter}
          tagline={siteSettings?.tagline}
        />

        <nav className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2.5 py-2 text-xs font-bold transition-colors xl:px-3 xl:text-sm ${
                  active
                    ? "bg-red-50 text-[#D92D20]"
                    : "text-[#111111] hover:bg-[#FAF7F2] hover:text-[#D92D20]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: XP + Streak Pill visible on BOTH Mobile & Desktop */}
        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setXpNotice(null);
              setXpPopoverOpen((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-[#0A0A0A] px-3 py-1.5 text-xs font-black text-white transition hover:border-[#D92D20]"
            aria-label="XP and Streak"
            title="View XP & Daily Streak"
          >
            <Flame className="h-3.5 w-3.5 text-[#D92D20]" />
            <span>{xpState.streakDays}</span>
            <span className="text-white">•</span>
            <Zap className="h-3.5 w-3.5 fill-[#D92D20] text-[#D92D20]" />
            <span>{xpState.xp}</span>
          </button>

          <Link
            href="/login"
            className="hidden items-center gap-1.5 rounded-lg border border-[#111111] bg-white px-3 py-2 text-xs font-extrabold text-[#111111] transition hover:bg-[#FAF7F2] lg:inline-flex xl:text-sm"
          >
            <User className="h-4 w-4 text-[#D92D20]" />
            <span>{user ? user.name.split(" ")[0] : "Login"}</span>
          </Link>

          <Link
            href="/tests"
            className="hidden items-center gap-1.5 rounded-lg bg-[#D92D20] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#B91C1C] lg:inline-flex"
          >
            <BookOpen className="h-4 w-4" />
            Start Test
          </Link>

          <button
            type="button"
            onClick={() => {
              setXpPopoverOpen(false);
              setMobileOpen((v) => !v);
            }}
            className="inline-flex items-center justify-center rounded-lg border border-[#111111] p-2 text-[#111111] hover:bg-[#FAF7F2] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          {/* XP & Streak Quick Popover (Mobile + Desktop) */}
          {xpPopoverOpen && (
            <div className="absolute top-12 right-0 z-50 w-72 rounded-2xl border border-[#111111] bg-white p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#111111] pb-2.5">
                <span className="text-sm font-black text-[#D92D20]">
                  Prime XP &amp; Streak
                </span>
                <button
                  type="button"
                  onClick={() => setXpPopoverOpen(false)}
                  className="rounded-md p-1 text-[#111111] hover:bg-[#FAF7F2]"
                  aria-label="Close XP menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl border border-[#111111] bg-[#0A0A0A] p-2.5 text-white">
                  <p className="text-[10px] font-bold text-white uppercase">
                    Total XP
                  </p>
                  <p className="mt-0.5 text-lg font-black text-[#D92D20]">
                    {xpState.xp}
                  </p>
                </div>
                <div className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-2.5 text-[#111111]">
                  <p className="text-[10px] font-bold text-[#111111] uppercase">
                    Streak
                  </p>
                  <p className="mt-0.5 text-lg font-black">
                    Day {xpState.streakDays}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClaimDaily}
                className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                  claimedToday
                    ? "border border-[#111111] bg-[#FAF7F2] text-[#111111]"
                    : "bg-[#D92D20] text-white hover:bg-[#B91C1C]"
                }`}
              >
                <Award className="h-4 w-4" />
                {claimedToday ? "Daily +50 XP Claimed" : "Claim Daily +50 XP"}
              </button>

              {xpNotice && (
                <p className="mt-2 rounded-lg border border-[#D92D20] bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-[#D92D20]">
                  {xpNotice}
                </p>
              )}

              <div className="mt-3 space-y-1 border-t border-[#111111] pt-2.5 text-[11px] font-semibold text-[#111111]">
                <p>• Mock Test Submit: +50 XP (+5 / correct)</p>
                <p>• Focus Session: +30 XP • Mind Arena: +25 XP</p>
                <p>• Daily Task / Doubt / Post: +10 to +15 XP</p>
              </div>

              <Link
                href="/play"
                onClick={() => setXpPopoverOpen(false)}
                className="mt-3 block rounded-xl bg-[#0A0A0A] py-2 text-center text-xs font-extrabold text-white hover:bg-[#D92D20]"
              >
                Open Play &amp; Leaderboard →
              </Link>
            </div>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#111111] bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-bold text-[#111111] hover:bg-red-50 hover:text-[#D92D20]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-[#111111] pt-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-[#111111] bg-white px-3 py-2 text-center text-xs font-extrabold text-[#111111]"
              >
                {user ? `${user.name} (Profile)` : "Student Login"}
              </Link>
              <Link
                href="/result"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-[#D92D20] px-3 py-2 text-center text-xs font-extrabold text-white"
              >
                Results
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
