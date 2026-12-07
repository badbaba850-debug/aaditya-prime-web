"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { fetchPublicSiteData } from "@/lib/adminStore";
import type { SiteSettings } from "@/types/test";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const pathname = usePathname();
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    let active = true;
    const load = () => {
      void fetchPublicSiteData().then((d) => {
        if (active) setSiteSettings(d.settings);
      });
    };
    load();
    window.addEventListener("aaditya-site-changed", load);
    return () => {
      active = false;
      window.removeEventListener("aaditya-site-changed", load);
    };
  }, []);

  if (pathname?.startsWith("/exam/")) {
    return null;
  }

  return (
    <footer className="relative z-10 border-t border-[#111111] bg-[#0A0A0A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <BrandLogo
              href="/"
              compact
              darkSurface
              brandName={siteSettings?.brandName}
              logoLetter={siteSettings?.logoLetter}
              tagline={siteSettings?.tagline}
            />
            <p className="mt-2 max-w-md text-sm text-white">
              Free, NTA-grade Computer Based Test (CBT) practice platform for
              JEE Main + Advanced &amp; NEET aspirants across India.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-sm font-bold text-white">
            <Link href="/" className="transition hover:text-[#D92D20]">
              Home
            </Link>
            <Link href="/tests" className="transition hover:text-[#D92D20]">
              Tests
            </Link>
            <Link
              href="/priority-map"
              className="transition hover:text-[#D92D20]"
            >
              Priority Map
            </Link>
            <Link
              href="/pyq-papers"
              className="transition hover:text-[#D92D20]"
            >
              PYQ Papers
            </Link>
            <Link
              href="/ncert-mapping"
              className="transition hover:text-[#D92D20]"
            >
              NCERT Map
            </Link>
            <Link href="/learn" className="transition hover:text-[#D92D20]">
              Learn
            </Link>
            <Link
              href="/plan-focus"
              className="transition hover:text-[#D92D20]"
            >
              Plan &amp; Focus
            </Link>
            <Link href="/community" className="transition hover:text-[#D92D20]">
              Community
            </Link>
            <Link href="/play" className="transition hover:text-[#D92D20]">
              Play &amp; XP
            </Link>
            <Link href="/pricing" className="transition hover:text-[#D92D20]">
              Pricing
            </Link>
            <Link href="/login" className="transition hover:text-[#D92D20]">
              Login
            </Link>
            <Link href="/admin" className="transition hover:text-[#D92D20]">
              Admin
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/20 pt-6 text-xs text-white sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()}{" "}
            {siteSettings?.brandName ?? "Aaditya Prime"}. Built with Next.js,
            Tailwind CSS &amp; Real Database.
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-2.5 py-1 font-bold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D92D20]" />
            Live Platform • {siteSettings?.brandName ?? "Aaditya Prime"}
          </span>
        </div>
      </div>
    </footer>
  );
}
