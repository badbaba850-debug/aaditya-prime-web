import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { mutateDb } from "@/lib/serverDb";

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      planId?: string;
      name?: string;
      priceNumber?: number;
      period?: string;
      badge?: string;
      description?: string;
      ctaLabel?: string;
      features?: string[];
    };
    if (!body.planId) {
      return NextResponse.json({ error: "planId required" }, { status: 400 });
    }

    const updated = await mutateDb((db) => {
      const idx = db.plans.findIndex((p) => p.id === body.planId);
      if (idx === -1) return null;
      const prev = db.plans[idx];
      const nextPrice =
        body.priceNumber !== undefined
          ? Math.max(0, Math.round(Number(body.priceNumber) || 0))
          : prev.priceNumber;

      const next = {
        ...prev,
        name: body.name !== undefined ? body.name.trim() || prev.name : prev.name,
        priceNumber: nextPrice,
        price: `₹${nextPrice}`,
        period:
          body.period !== undefined
            ? body.period.trim() || prev.period
            : prev.period,
        badge:
          body.badge !== undefined
            ? body.badge.trim() || undefined
            : prev.badge,
        description:
          body.description !== undefined
            ? body.description.trim()
            : prev.description,
        ctaLabel:
          body.ctaLabel !== undefined
            ? body.ctaLabel.trim() || prev.ctaLabel
            : prev.ctaLabel,
        features:
          Array.isArray(body.features) && body.features.length > 0
            ? body.features.map((f) => f.trim()).filter(Boolean)
            : prev.features,
      };
      db.plans[idx] = next;
      return next;
    });

    if (!updated) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }
    return NextResponse.json({ plan: updated });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
