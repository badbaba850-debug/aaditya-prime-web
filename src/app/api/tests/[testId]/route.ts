import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { readDb } from "@/lib/serverDb";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ testId: string }> }
) {
  const { testId } = await context.params;
  const db = await readDb();
  const test = db.tests.find((t) => t.id === testId);
  if (!test) {
    return NextResponse.json({ error: "Test not found" }, { status: 404 });
  }
  if (test.isActive === false && !isAdminRequest(req)) {
    return NextResponse.json(
      { error: "Ye test abhi active nahi hai." },
      { status: 403 }
    );
  }
  return NextResponse.json({ test });
}
