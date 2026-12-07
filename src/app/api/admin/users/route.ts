import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { mutateDb } from "@/lib/serverDb";

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      userId?: string;
      plan?: "Free" | "Pro";
      isBlocked?: boolean;
    };
    if (!body.userId) {
      return NextResponse.json({ error: "userId required" }, { status: 400 });
    }

    const updated = await mutateDb((db) => {
      const idx = db.users.findIndex((u) => u.id === body.userId);
      if (idx === -1) return null;
      const prev = db.users[idx];
      const next = {
        ...prev,
        plan: body.plan ?? prev.plan,
        isBlocked:
          body.isBlocked !== undefined ? body.isBlocked : prev.isBlocked,
      };
      db.users[idx] = next;
      return next;
    });

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
