"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Tag, X } from "lucide-react";
import { fetchPublicSiteData } from "@/lib/adminStore";
import { getCurrentUser, saveCurrentUser } from "@/lib/userStore";
import type { PricingPlan } from "@/types/test";

export function PricingClient() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);

  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerClass, setBuyerClass] = useState("12th");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountPercent: number;
  } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [checkoutMsg, setCheckoutMsg] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      void fetchPublicSiteData().then((d) => {
        if (!active) return;
        setPlans(d.plans);
        setLoaded(true);
      });
    };
    load();
    const u = getCurrentUser();
    if (u) {
      setBuyerName(u.name);
      setBuyerPhone(u.phone);
      if (u.studentClass) setBuyerClass(u.studentClass);
    }
    window.addEventListener("aaditya-site-changed", load);
    return () => {
      active = false;
      window.removeEventListener("aaditya-site-changed", load);
    };
  }, []);

  const openCheckout = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMsg(null);
    setCheckoutMsg(null);
  };

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const json = (await res.json()) as {
        coupon?: { code: string; discountPercent: number };
        error?: string;
      };
      if (!res.ok || !json.coupon) {
        setAppliedCoupon(null);
        setCouponMsg(json.error ?? "Invalid coupon");
        return;
      }
      setAppliedCoupon(json.coupon);
      setCouponMsg(
        `Coupon ${json.coupon.code} applied! ${json.coupon.discountPercent}% OFF`
      );
    } catch {
      setCouponMsg("Coupon check nahi ho paya.");
    }
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setCheckoutMsg(null);
    setPaying(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          userName: buyerName.trim(),
          userPhone: buyerPhone.replace(/\D/g, ""),
          studentClass: buyerClass,
          couponCode: appliedCoupon?.code ?? "",
        }),
      });
      const json = (await res.json()) as {
        payment?: { amount: number };
        user?: {
          id: string;
          name: string;
          phone: string;
          studentClass: string;
          plan: "Free" | "Pro";
          lastLoginAt: string;
        };
        error?: string;
      };
      if (!res.ok || !json.payment) {
        setCheckoutMsg(json.error ?? "Payment failed.");
        return;
      }
      if (json.user) {
        saveCurrentUser({
          id: json.user.id,
          name: json.user.name,
          phone: json.user.phone,
          studentClass: json.user.studentClass,
          plan: json.user.plan,
          loggedInAt: json.user.lastLoginAt,
        });
      }
      setCheckoutMsg(
        `Payment successful (₹${json.payment.amount})! Aapka Pro Plan active ho gaya hai.`
      );
    } catch {
      setCheckoutMsg("Server error. Dobara try karein.");
    } finally {
      setPaying(false);
    }
  };

  const finalPrice = selectedPlan
    ? Math.max(
        0,
        Math.round(
          selectedPlan.priceNumber *
            (1 - (appliedCoupon?.discountPercent ?? 0) / 100)
        )
      )
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
          <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          Aaditya Prime Plans
        </div>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
          Simple &amp; Affordable Pricing
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white sm:text-base">
          Free se shuru karo aur jab chaho tab Pro, Test Series ya Annual Prime
          plan par upgrade karo.
        </p>
      </div>

      {/* Pricing Cards */}
      {!loaded ? (
        <div className="mt-8 rounded-2xl border border-[#111111] bg-white p-10 text-center text-sm font-bold text-[#111111]">
          Loading Plans...
        </div>
      ) : plans.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#111111] bg-white p-10 text-center text-sm font-bold text-[#111111]">
          No Data Yet
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-md shadow-black/5 transition hover:-translate-y-1 hover:shadow-lg ${
                plan.badge ? "border-2 border-[#D92D20]" : "border-[#111111]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-black text-[#D92D20]">
                    {plan.name}
                  </h2>
                  {plan.badge && (
                    <span className="rounded-full bg-[#D92D20] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-black text-[#111111]">
                    {plan.price}
                  </span>
                  <span className="text-xs font-bold text-[#111111]">
                    / {plan.period}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#111111]">
                  {plan.description}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[#111111] pt-4">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs font-semibold text-[#111111]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.priceNumber === 0 ? (
                <Link
                  href="/tests"
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-[#D92D20] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
                >
                  {plan.ctaLabel}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openCheckout(plan)}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-[#D92D20] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
                >
                  {plan.ctaLabel}
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Real Checkout & Coupon Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#111111] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#111111] pb-3">
              <h3 className="text-xl font-black text-[#D92D20]">
                {selectedPlan.name} Plan — ₹{finalPrice}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="rounded-lg p-1 text-[#111111] hover:bg-[#FAF7F2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCompletePayment} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Aapka Naam"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="10-digit Phone"
                  className="rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
                />
                <select
                  value={buyerClass}
                  onChange={(e) => setBuyerClass(e.target.value)}
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-sm font-bold text-[#111111]"
                >
                  <option value="11th">Class 11th</option>
                  <option value="12th">Class 12th</option>
                  <option value="Dropper">Dropper</option>
                </select>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute top-2.5 left-3 h-4 w-4 text-[#111111]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) =>
                      setCouponInput(e.target.value.toUpperCase())
                    }
                    placeholder="Coupon Code (Optional)"
                    className="w-full rounded-xl border border-[#111111] bg-[#FAF7F2] py-2 pr-3 pl-9 text-xs font-bold text-[#111111] placeholder:text-[#111111]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-xl bg-[#0A0A0A] px-4 py-2 text-xs font-extrabold text-white"
                >
                  Apply
                </button>
              </div>

              {couponMsg && (
                <p className="text-xs font-bold text-[#D92D20]">{couponMsg}</p>
              )}

              {checkoutMsg && (
                <p className="rounded-xl border border-[#111111] bg-[#FAF7F2] px-3 py-2 text-xs font-bold text-[#111111]">
                  {checkoutMsg}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="rounded-xl border border-[#111111] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] hover:bg-[#FAF7F2]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="rounded-xl bg-[#D92D20] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  {paying ? "Processing..." : `Pay ₹${finalPrice}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
