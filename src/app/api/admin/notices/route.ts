import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { mutateDb } from "@/lib/serverDb";
import type { AdminNotice } from "@/types/test";

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { title?: string; message?: string };
    const title = (body.title ?? "").trim();
    const message = (body.message ?? "").trim();
    if (!title || !message) {
      return NextResponse.json(
        { error: "Title aur message dono zaroori hain." },
        { status: 400 }
      );
    }
    const created: AdminNotice = {
      id: `notice-${Date.now()}`,
      title,
      message,
      createdAt: new Date().toISOString(),
    };
    await mutateDb((db) => {
      db.notices.unshift(created);
    });
    return NextResponse.json({ notice: created });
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
    db.notices = db.notices.filter((n) => n.id !== id);
  });
  return NextResponse.json({ deleted: id });
}
