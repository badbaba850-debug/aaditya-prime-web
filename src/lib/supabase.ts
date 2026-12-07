import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { addXp } from "@/lib/progressStore";
import { getCurrentUser } from "@/lib/userStore";
import type { MockTest, TestAttempt } from "@/types/test";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes("your-project-id") &&
    !supabaseAnonKey.includes("your-supabase-anon-key")
);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

/**
 * Saves a real attempt to the server database (/api/attempts -> JSON/Supabase)
 * and caches it in localStorage for instant client access.
 */
export async function persistAttempt(attempt: TestAttempt): Promise<void> {
  const user = getCurrentUser();
  const enrichedAttempt: TestAttempt = user
    ? {
        ...attempt,
        userName: attempt.userName ?? user.name,
        userPhone: attempt.userPhone ?? user.phone,
      }
    : attempt;

  if (typeof window !== "undefined") {
    try {
      const key = "aaditya_prime_attempts";
      const existingRaw = window.localStorage.getItem(key);
      const existing: Record<string, TestAttempt> = existingRaw
        ? JSON.parse(existingRaw)
        : {};
      existing[enrichedAttempt.id] = enrichedAttempt;
      window.localStorage.setItem(key, JSON.stringify(existing));
      window.localStorage.setItem(
        "aaditya_prime_latest_attempt",
        enrichedAttempt.id
      );
      addXp(50 + enrichedAttempt.correctCount * 5);
    } catch {
      // Ignore storage quota errors
    }
  }

  try {
    await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enrichedAttempt),
    });
  } catch {
    // ignore network failure
  }
}

export async function fetchAttemptFromServer(
  attemptId: string
): Promise<{ attempt: TestAttempt | null; test: MockTest | null }> {
  try {
    const res = await fetch(
      `/api/attempts?id=${encodeURIComponent(attemptId)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return { attempt: null, test: null };
    const data = (await res.json()) as {
      attempt?: TestAttempt | null;
      test?: MockTest | null;
    };
    return { attempt: data.attempt ?? null, test: data.test ?? null };
  } catch {
    return { attempt: null, test: null };
  }
}

export async function fetchUserAttemptsFromServer(
  phone?: string
): Promise<TestAttempt[]> {
  try {
    const qs = phone ? `?phone=${encodeURIComponent(phone)}` : "";
    const res = await fetch(`/api/attempts${qs}`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = (await res.json()) as { attempts?: TestAttempt[] };
    return data.attempts ?? [];
  } catch {
    return [];
  }
}

export function loadLocalAttempt(attemptId: string): TestAttempt | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("aaditya_prime_attempts");
    if (!raw) return null;
    const parsed: Record<string, TestAttempt> = JSON.parse(raw);
    return parsed[attemptId] ?? null;
  } catch {
    return null;
  }
}

export function loadAllLocalAttempts(): TestAttempt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem("aaditya_prime_attempts");
    if (!raw) return [];
    const parsed: Record<string, TestAttempt> = JSON.parse(raw);
    const all = Object.values(parsed).sort(
      (a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
    const user = getCurrentUser();
    if (!user) return all;
    const userScoped = all.filter((a) => a.userPhone === user.phone);
    return userScoped.length > 0 ? userScoped : all;
  } catch {
    return [];
  }
}
