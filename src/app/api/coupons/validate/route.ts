import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/serverDb";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { code?: string };
    const code = (body.code ?? "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json(
        { error: "Coupon code likhein." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const coupon = db.coupons.find((c) => c.code === code && c.isActive);
    if (!coupon) {
      return NextResponse.json(
        { error: "Invalid coupon code." },
        { status: 404 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    if (coupon.expiryDate && coupon.expiryDate < today) {
      return NextResponse.json(
        { error: "Ye coupon expire ho chuka hai." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        expiryDate: coupon.expiryDate,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
