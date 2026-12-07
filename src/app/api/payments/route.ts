import { NextRequest, NextResponse } from "next/server";
import { mutateDb } from "@/lib/serverDb";
import type { DbUser, PaymentRecord } from "@/types/test";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      planId?: string;
      userName?: string;
      userPhone?: string;
      studentClass?: string;
      couponCode?: string;
    };

    const planId = (body.planId ?? "").trim();
    const userName = (body.userName ?? "").trim();
    const userPhone = (body.userPhone ?? "").replace(/\D/g, "");
    const studentClass = (body.studentClass ?? "12th").trim() || "12th";
    const couponCode = (body.couponCode ?? "").trim().toUpperCase();

    if (!planId || userName.length < 2 || userPhone.length !== 10) {
      return NextResponse.json(
        { error: "Valid plan, naam aur 10 digit phone number zaroori hai." },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const plan = db.plans.find((p) => p.id === planId);
      if (!plan) return { error: "Plan nahi mila.", status: 404 as const };

      let discountPercent = 0;
      let appliedCode: string | undefined;
      if (couponCode) {
        const coupon = db.coupons.find(
          (c) => c.code === couponCode && c.isActive
        );
        const today = new Date().toISOString().slice(0, 10);
        if (coupon && (!coupon.expiryDate || coupon.expiryDate >= today)) {
          discountPercent = coupon.discountPercent;
          appliedCode = coupon.code;
        }
      }

      const originalAmount = plan.priceNumber;
      const finalAmount = Math.max(
        0,
        Math.round(originalAmount * (1 - discountPercent / 100))
      );

      let userIdx = db.users.findIndex((u) => u.phone === userPhone);
      const now = new Date().toISOString();
      if (userIdx === -1) {
        const createdUser: DbUser = {
          id: `usr-${Date.now()}`,
          name: userName,
          phone: userPhone,
          studentClass,
          plan: plan.id === "free" ? "Free" : "Pro",
          isBlocked: false,
          xp: 0,
          streakDays: 1,
          lastClaimDate: null,
          quizzesPlayed: 0,
          focusMinutes: 0,
          createdAt: now,
          lastLoginAt: now,
        };
        db.users.unshift(createdUser);
        userIdx = 0;
      } else {
        if (db.users[userIdx].isBlocked) {
          return {
            error: "Aapka account block kiya gaya hai.",
            status: 403 as const,
          };
        }
        db.users[userIdx] = {
          ...db.users[userIdx],
          name: userName,
          studentClass,
          plan: plan.id === "free" ? db.users[userIdx].plan : "Pro",
          lastLoginAt: now,
        };
      }

      const payment: PaymentRecord = {
        id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: db.users[userIdx].id,
        userName,
        userPhone,
        planId: plan.id,
        planName: plan.name,
        amount: finalAmount,
        originalAmount,
        discountPercent,
        couponCode: appliedCode,
        status: "paid",
        createdAt: now,
      };
      db.payments.unshift(payment);

      return { payment, user: db.users[userIdx] };
    });

    if ("error" in result && result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
