import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { mutateDb } from "@/lib/serverDb";
import type { CouponRecord } from "@/types/test";

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      code?: string;
      discountPercent?: number;
      expiryDate?: string;
    };
    const code = (body.code ?? "").trim().toUpperCase();
    const discountPercent = Math.min(
      100,
      Math.max(1, Math.round(Number(body.discountPercent) || 0))
    );
    const expiryDate = (body.expiryDate ?? "").trim();

    if (!code || !expiryDate) {
      return NextResponse.json(
        { error: "Coupon code, discount %, aur expiry date sab zaroori hain." },
        { status: 400 }
      );
    }

    const created: CouponRecord = {
      id: `cpn-${Date.now()}`,
      code,
      discountPercent,
      expiryDate,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const dup = await mutateDb((db) => {
      if (db.coupons.some((c) => c.code === code)) return true;
      db.coupons.unshift(created);
      return false;
    });

    if (dup) {
      return NextResponse.json(
        { error: "Ye coupon code pehle se maujood hai." },
        { status: 409 }
      );
    }

    return NextResponse.json({ coupon: created });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  await mutateDb((db) => {
    db.coupons = db.coupons.filter((c) => c.id !== id);
  });
  return NextResponse.json({ deleted: id });
}
