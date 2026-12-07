import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { computeDashboardStats, readDb } from "@/lib/serverDb";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readDb();
  return NextResponse.json({
    stats: computeDashboardStats(db),
    tests: db.tests,
    users: db.users,
    payments: db.payments,
    plans: db.plans,
    coupons: db.coupons,
    notices: db.notices,
    settings: db.settings,
  });
}
