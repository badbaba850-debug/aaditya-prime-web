import { NextRequest, NextResponse } from "next/server";
import { mutateDb, readDb } from "@/lib/serverDb";
import type { CommunityPost } from "@/types/test";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ posts: db.communityPosts });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: "create" | "like" | "reply";
      postId?: string;
      author?: string;
      exam?: "JEE 2026" | "NEET 2026";
      tag?: "Physics" | "Chemistry" | "Maths" | "Strategy";
      text?: string;
    };

    if (body.action === "like" && body.postId) {
      const posts = await mutateDb((db) => {
        db.communityPosts = db.communityPosts.map((p) =>
          p.id === body.postId ? { ...p, likes: p.likes + 1 } : p
        );
        return db.communityPosts;
      });
      return NextResponse.json({ posts });
    }

    if (body.action === "reply" && body.postId && body.text?.trim()) {
      const posts = await mutateDb((db) => {
        db.communityPosts = db.communityPosts.map((p) =>
          p.id === body.postId
            ? {
                ...p,
                replies: [
                  ...p.replies,
                  {
                    author: body.author?.trim() || "Student",
                    text: body.text!.trim(),
                  },
                ],
              }
            : p
        );
        return db.communityPosts;
      });
      return NextResponse.json({ posts });
    }

    const text = (body.text ?? "").trim();
    if (!text) {
      return NextResponse.json({ error: "Text required" }, { status: 400 });
    }

    const created: CommunityPost = {
      id: `post-${Date.now()}`,
      author: body.author?.trim() || "Student",
      exam: body.exam === "NEET 2026" ? "NEET 2026" : "JEE 2026",
      tag: body.tag ?? "Strategy",
      text,
      likes: 0,
      replies: [],
      createdAt: "Just now",
    };

    const posts = await mutateDb((db) => {
      db.communityPosts.unshift(created);
      return db.communityPosts;
    });

    return NextResponse.json({ post: created, posts });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
