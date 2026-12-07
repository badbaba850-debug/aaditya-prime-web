"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, LogOut, Phone, Trophy, User } from "lucide-react";
import { fetchUserAttemptsFromServer } from "@/lib/supabase";
import {
  getCurrentUser,
  loginUserAsync,
  logoutUser,
  refreshCurrentUser,
  type StudentUser,
} from "@/lib/userStore";
import type { TestAttempt } from "@/types/test";

export function LoginClient() {
  const [user, setUser] = useState<StudentUser | null>(null);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [studentClass, setStudentClass] = useState("12th");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const syncUserAndResults = async () => {
    const synced = await refreshCurrentUser();
    const activeUser = synced ?? getCurrentUser();
    setUser(activeUser);
    if (activeUser?.phone) {
      const serverAttempts = await fetchUserAttemptsFromServer(
        activeUser.phone
      );
      setAttempts(serverAttempts);
    } else {
      setAttempts([]);
    }
  };

  useEffect(() => {
    void syncUserAndResults();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginUserAsync(name, phone, studentClass);
      if (res.error || !res.user) {
        setError(res.error ?? "Login nahi ho paya.");
        return;
      }
      setName("");
      setPhone("");
      await syncUserAndResults();
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setAttempts([]);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
          <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          Student Account
        </div>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
          Student Login — Naam + Phone
        </h1>
        <p className="mt-1.5 text-sm text-white">
          Apne Naam, Phone number aur Class se login karo taaki aapke saare
          Mock Test results database me hamesha saved rahein.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-12">
        {/* Login Form or Active Profile */}
        <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 md:col-span-5">
          {user ? (
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0A0A0A] text-[#D92D20]">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111111] uppercase">
                    Logged In As
                  </p>
                  <p className="text-lg font-black text-[#111111]">
                    {user.name}
                  </p>
                  <p className="text-xs font-bold text-[#D92D20]">
                    +91 {user.phone} • Class {user.studentClass ?? "12th"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-[#111111] bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-extrabold text-[#111111]">
                <span>Current Plan</span>
                <span
                  className={`rounded px-2 py-0.5 text-white ${
                    user.plan === "Pro" ? "bg-[#D92D20]" : "bg-[#0A0A0A]"
                  }`}
                >
                  {user.plan ?? "Free"}
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/tests"
                  className="inline-flex items-center justify-center rounded-xl bg-[#D92D20] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
                >
                  Give New Mock Test
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#111111] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#FAF7F2]"
                >
                  <LogOut className="h-4 w-4 text-[#D92D20]" />
                  Switch Account / Logout
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <h2 className="text-xl font-black text-[#D92D20]">Quick Login</h2>

              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#111111] uppercase">
                  Aapka Naam
                </label>
                <div className="relative">
                  <User className="absolute top-3 left-3 h-4 w-4 text-[#111111]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Kumar"
                    className="w-full rounded-xl border border-[#111111] bg-white py-2.5 pr-3.5 pl-9 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#111111] uppercase">
                  Phone Number (10 Digits)
                </label>
                <div className="relative">
                  <Phone className="absolute top-3 left-3 h-4 w-4 text-[#111111]" />
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-xl border border-[#111111] bg-white py-2.5 pr-3.5 pl-9 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#111111] uppercase">
                  Class
                </label>
                <div className="relative">
                  <GraduationCap className="absolute top-3 left-3 h-4 w-4 text-[#111111]" />
                  <select
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    className="w-full rounded-xl border border-[#111111] bg-white py-2.5 pr-3.5 pl-9 text-sm font-bold text-[#111111]"
                  >
                    <option value="11th">Class 11th</option>
                    <option value="12th">Class 12th</option>
                    <option value="Dropper">Dropper</option>
                  </select>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-[#D92D20] bg-red-50 px-3 py-2 text-xs font-bold text-[#D92D20]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#D92D20] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login & Save Results"}
              </button>
            </form>
          )}
        </div>

        {/* Saved Results */}
        <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 md:col-span-7">
          <div className="flex items-center justify-between border-b border-[#111111] pb-3">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#D92D20]">
              <Trophy className="h-5 w-5" />
              Saved Test Results
            </h2>
            <span className="rounded-md bg-[#0A0A0A] px-2.5 py-1 text-xs font-extrabold text-white">
              {attempts.length} Attempts
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {attempts.length === 0 ? (
              <p className="py-8 text-center text-sm font-bold text-[#111111]">
                No Data Yet
              </p>
            ) : (
              attempts.map((att) => (
                <Link
                  key={att.id}
                  href={`/result/${att.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-4 transition hover:bg-white"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#111111]">
                      {att.testTitle}
                    </p>
                    <p className="text-xs font-semibold text-[#111111]">
                      AIR #{att.estimatedRank.toLocaleString("en-IN")} •{" "}
                      {att.accuracy}% Accuracy
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#D92D20] px-3 py-1.5 text-xs font-extrabold text-white">
                    {att.totalMarks} / {att.maxMarks}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
