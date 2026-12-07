import { NextResponse } from "next/server";
import { buildPublicSiteData, readDb } from "@/lib/serverDb";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(buildPublicSiteData(db));
}
