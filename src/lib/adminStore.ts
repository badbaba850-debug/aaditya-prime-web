import type { MockTest, PublicSiteData } from "@/types/test";

export const DEFAULT_PUBLIC_SITE_DATA: PublicSiteData = {
  settings: {
    brandName: "Aaditya Prime",
    logoLetter: "A",
    tagline: "Padho Prime. Jeeto Prime.",
    heroHeadline: "JEE 2026 - Aaditya Prime",
    heroSubheadline: "JEE + NEET, Sab Kuch Ek Hi Jagah.",
    announcementText: "",
  },
  plans: [],
  notices: [],
  activeTests: [],
  stats: {
    totalUsers: 0,
    totalAttempts: 0,
    totalRevenue: 0,
    proUsers: 0,
    activeTests: 0,
  },
};

export async function fetchPublicSiteData(): Promise<PublicSiteData> {
  try {
    const res = await fetch("/api/site", { cache: "no-store" });
    if (!res.ok) return DEFAULT_PUBLIC_SITE_DATA;
    return (await res.json()) as PublicSiteData;
  } catch {
    return DEFAULT_PUBLIC_SITE_DATA;
  }
}

export async function fetchLiveTestById(
  testId: string
): Promise<MockTest | undefined> {
  try {
    const res = await fetch(`/api/tests/${encodeURIComponent(testId)}`, {
      cache: "no-store",
    });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { test?: MockTest };
    return data.test;
  } catch {
    return undefined;
  }
}

export function getAllMergedTests(): MockTest[] {
  return [];
}

export function getMergedTestById(): MockTest | undefined {
  return undefined;
}
