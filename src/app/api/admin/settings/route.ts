import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { mutateDb } from "@/lib/serverDb";
import type { SiteSettings } from "@/types/test";

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<SiteSettings>;
    const updated = await mutateDb((db) => {
      db.settings = {
        brandName:
          body.brandName !== undefined
            ? body.brandName.trim() || db.settings.brandName
            : db.settings.brandName,
        logoLetter:
          body.logoLetter !== undefined
            ? (body.logoLetter.trim().slice(0, 2) || db.settings.logoLetter)
            : db.settings.logoLetter,
        tagline:
          body.tagline !== undefined
            ? body.tagline.trim() || db.settings.tagline
            : db.settings.tagline,
        heroHeadline:
          body.heroHeadline !== undefined
            ? body.heroHeadline.trim() || db.settings.heroHeadline
            : db.settings.heroHeadline,
        heroSubheadline:
          body.heroSubheadline !== undefined
            ? body.heroSubheadline.trim() || db.settings.heroSubheadline
            : db.settings.heroSubheadline,
        announcementText:
          body.announcementText !== undefined
            ? body.announcementText.trim()
            : db.settings.announcementText,
      };
      return db.settings;
    });

    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
