"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Send, ThumbsUp, Users } from "lucide-react";
import { addXp } from "@/lib/progressStore";
import { getCurrentUser } from "@/lib/userStore";
import type { CommunityPost } from "@/types/test";

interface PeerItem {
  id: string;
  name: string;
  studentClass: string;
  plan: string;
  xp: number;
}

export function CommunityClient() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [peers, setPeers] = useState<PeerItem[]>([]);
  const [newTag, setNewTag] = useState<CommunityPost["tag"]>("Strategy");
  const [newText, setNewText] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [tagFilter, setTagFilter] = useState<string>("All");
  const [peerSearch, setPeerSearch] = useState("");

  useEffect(() => {
    let active = true;
    void fetch("/api/community", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { posts?: CommunityPost[] }) => {
        if (active) setPosts(d.posts ?? []);
      })
      .catch(() => undefined);

    void fetch("/api/users/login", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { peers?: PeerItem[] }) => {
        if (active) setPeers(d.peers ?? []);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const user = getCurrentUser();
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create",
        author: user?.name ?? "Student",
        exam: "JEE 2026",
        tag: newTag,
        text: newText.trim(),
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { posts?: CommunityPost[] };
      if (json.posts) setPosts(json.posts);
      setNewText("");
      addXp(10);
    }
  };

  const toggleLike = async (postId: string) => {
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like", postId }),
    });
    if (res.ok) {
      const json = (await res.json()) as { posts?: CommunityPost[] };
      if (json.posts) setPosts(json.posts);
    }
  };

  const handleReply = async (postId: string) => {
    const draft = (replyDrafts[postId] ?? "").trim();
    if (!draft) return;
    const user = getCurrentUser();
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reply",
        postId,
        author: user?.name ?? "Student",
        text: draft,
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { posts?: CommunityPost[] };
      if (json.posts) setPosts(json.posts);
      setReplyDrafts((prev) => ({ ...prev, [postId]: "" }));
    }
  };

  const filteredPosts = posts.filter((p) =>
    tagFilter === "All" ? true : p.tag === tagFilter
  );

  const filteredPeers = peers.filter(
    (peer) =>
      peer.name.toLowerCase().includes(peerSearch.toLowerCase()) ||
      peer.studentClass.toLowerCase().includes(peerSearch.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Banner */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-6 text-white shadow-lg sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
          <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          Aaditya Prime • Community Space
        </div>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-[#D92D20] sm:text-4xl">
          Student Community &amp; Study Peers
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white sm:text-base">
          Doubts pucho, apni preparation strategy share karo, aur registered
          aspirants ke saath connect karo.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: Feed & Post Composer */}
        <div className="space-y-6 lg:col-span-8">
          <form
            onSubmit={handleAddPost}
            className="rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-black text-[#D92D20]">
                Share a Doubt or Study Tip (+10 XP)
              </h2>
              <select
                value={newTag}
                onChange={(e) =>
                  setNewTag(e.target.value as CommunityPost["tag"])
                }
                className="rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
              >
                <option value="Strategy">Strategy</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Maths">Maths</option>
              </select>
            </div>
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Apna doubt, trick ya daily progress share karo..."
                className="flex-1 rounded-xl border border-[#111111] bg-white px-4 py-2.5 text-sm font-medium text-[#111111] placeholder:text-[#111111]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D92D20] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#B91C1C]"
              >
                <Send className="h-4 w-4" />
                Post
              </button>
            </div>
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {["All", "Physics", "Chemistry", "Maths", "Strategy"].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setTagFilter(tag)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                  tagFilter === tag
                    ? "bg-[#D92D20] text-white"
                    : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Posts Feed */}
          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-[#111111] bg-white p-8 text-center text-sm font-bold text-[#111111]">
              No Data Yet — Pehla doubt ya study tip upar se post karein.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A0A0A] text-xs font-black text-white">
                        {post.author[0]?.toUpperCase() ?? "S"}
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-[#111111]">
                          {post.author}
                        </p>
                        <p className="text-[11px] font-semibold text-[#111111]">
                          {post.exam} • {post.createdAt}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-md bg-[#D92D20] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      {post.tag}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed font-medium text-[#111111]">
                    {post.text}
                  </p>

                  <div className="mt-4 flex items-center gap-4 border-t border-[#111111] pt-3">
                    <button
                      type="button"
                      onClick={() => toggleLike(post.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 text-xs font-extrabold text-[#111111] transition hover:bg-white"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {post.likes}
                    </button>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#111111]">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {post.replies.length} Replies
                    </span>
                  </div>

                  {post.replies.length > 0 && (
                    <div className="mt-3 space-y-2 border-l-2 border-[#D92D20] pl-3">
                      {post.replies.map((r, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-[#111111] bg-[#FAF7F2] px-3 py-2 text-xs"
                        >
                          <span className="font-extrabold text-[#111111]">
                            {r.author}:{" "}
                          </span>
                          <span className="text-[#111111]">{r.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[post.id] ?? ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder="Write a reply..."
                      className="flex-1 rounded-lg border border-[#111111] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
                    />
                    <button
                      type="button"
                      onClick={() => handleReply(post.id)}
                      className="rounded-lg bg-[#0A0A0A] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#D92D20]"
                    >
                      Reply
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: Real Study Peers Directory */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-[#111111] bg-white p-5 shadow-md shadow-black/5">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#D92D20]">
              <Users className="h-5 w-5" />
              Registered Study Peers
            </h2>
            <input
              type="text"
              value={peerSearch}
              onChange={(e) => setPeerSearch(e.target.value)}
              placeholder="Search by name or class..."
              className="mt-3 w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
            />
            {filteredPeers.length === 0 ? (
              <p className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] py-6 text-center text-xs font-bold text-[#111111]">
                No Data Yet
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {filteredPeers.map((peer) => (
                  <div
                    key={peer.id}
                    className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-extrabold text-[#111111]">
                        {peer.name}
                      </p>
                      <span className="rounded bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-bold text-white">
                        Class {peer.studentClass}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#D92D20]">
                      {peer.plan} • {peer.xp} XP
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
