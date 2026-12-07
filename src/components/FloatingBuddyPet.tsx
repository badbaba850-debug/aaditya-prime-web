"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Camera,
  FileText,
  Mic,
  MicOff,
  Send,
  X,
} from "lucide-react";
import type { BuddyStructuredAnswer } from "@/app/api/buddy/route";
import { addXp } from "@/lib/progressStore";

type BuddyMode = "doubt" | "formula" | "notes" | "photo";

interface ChatMessage {
  id: string;
  sender: "user" | "buddy";
  text?: string;
  imagePreviewUrl?: string;
  structured?: BuddyStructuredAnswer;
  errorText?: string;
}

const POS_KEY = "aaditya_prime_buddy_pos";

export function FloatingBuddyPet() {
  // Position & Dragging
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [wander, setWander] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const petRef = useRef<HTMLDivElement>(null);

  // Eyes: Blink + Look at Mouse
  const [isBlinking, setIsBlinking] = useState(false);
  const [eyeOffset, setEyeOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  // Chat Popup
  const [chatOpen, setChatOpen] = useState(false);
  const [mode, setMode] = useState<BuddyMode>("doubt");
  const [inputText, setInputText] = useState("");
  const [pendingImage, setPendingImage] = useState<{
    previewUrl: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize position + event listeners
  useEffect(() => {
    const clampPos = (x: number, y: number) => ({
      x: Math.max(12, Math.min(window.innerWidth - 82, x)),
      y: Math.max(70, Math.min(window.innerHeight - 90, y)),
    });

    try {
      const savedPos = window.localStorage.getItem(POS_KEY);
      if (savedPos) {
        const parsed = JSON.parse(savedPos) as { x: number; y: number };
        setPos(clampPos(parsed.x, parsed.y));
      } else {
        setPos(clampPos(window.innerWidth - 90, window.innerHeight - 102));
      }
    } catch {
      setPos({ x: 24, y: 240 });
    }

    const onOpenBuddy = () => setChatOpen(true);
    window.addEventListener("aaditya-open-buddy", onOpenBuddy);

    const onResize = () => {
      setPos((curr) => (curr ? clampPos(curr.x, curr.y) : curr));
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("aaditya-open-buddy", onOpenBuddy);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Periodic Blinking
  useEffect(() => {
    const id = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  // Gentle Idle Movement when closed and not dragging
  useEffect(() => {
    if (chatOpen || isDragging) {
      setWander({ dx: 0, dy: 0 });
      return;
    }
    const id = setInterval(() => {
      setWander({
        dx: Math.round((Math.random() - 0.5) * 24),
        dy: Math.round((Math.random() - 0.5) * 16),
      });
    }, 2600);
    return () => clearInterval(id);
  }, [chatOpen, isDragging]);

  // Eye Tracking toward Mouse Cursor
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!petRef.current) return;
      const rect = petRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxShift = 3.5;
      const scale = Math.min(1, dist / 140) * maxShift;
      setEyeOffset({
        x: (dx / dist) * scale,
        y: (dy / dist) * scale,
      });
    };
    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, chatOpen]);

  // Pointer Drag Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pos) return;
    e.preventDefault();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = ev.clientX - dragRef.current.startX;
      const dy = ev.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 6) {
        dragRef.current.moved = true;
      }
      const nextX = Math.max(
        8,
        Math.min(window.innerWidth - 76, dragRef.current.origX + dx)
      );
      const nextY = Math.max(
        64,
        Math.min(window.innerHeight - 86, dragRef.current.origY + dy)
      );
      setPos({ x: nextX, y: nextY });
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      setIsDragging(false);

      const wasMoved = dragRef.current?.moved ?? false;
      dragRef.current = null;

      if (!wasMoved) {
        setChatOpen((v) => !v);
      } else {
        setPos((latest) => {
          if (latest) {
            try {
              window.localStorage.setItem(POS_KEY, JSON.stringify(latest));
            } catch {
              // ignore
            }
          }
          return latest;
        });
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? "");
      const [meta, base64] = dataUrl.split(",");
      const mimeMatch = meta?.match(/data:(.*?);base64/);
      if (base64 && mimeMatch?.[1]) {
        setPendingImage({
          previewUrl: dataUrl,
          base64,
          mimeType: mimeMatch[1],
        });
        setMode("photo");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleVoiceInput = () => {
    setVoiceNote(null);
    const SpeechRec =
      (window as unknown as {
        SpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          onresult: (ev: {
            results: ArrayLike<ArrayLike<{ transcript: string }>>;
          }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          onresult: (ev: {
            results: ArrayLike<ArrayLike<{ transcript: string }>>;
          }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
        };
      }).SpeechRecognition ||
      (window as unknown as {
        webkitSpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          onresult: (ev: {
            results: ArrayLike<ArrayLike<{ transcript: string }>>;
          }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
        };
      }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote(
        "Voice Mic is browser mein supported nahi hai — neeche type karke pucho!"
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "en-IN";
      rec.interimResults = false;
      setIsListening(true);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) {
          setInputText((prev) =>
            prev ? `${prev} ${transcript}` : transcript
          );
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceNote("Voice capture nahi ho paya — dobara try karo.");
      };
      rec.onend = () => {
        setIsListening(false);
      };
      rec.start();
    } catch {
      setIsListening(false);
      setVoiceNote("Mic start nahi ho paya.");
    }
  };

  const sendQuestion = async (overrideText?: string, overrideMode?: BuddyMode) => {
    if (loading) return;

    const activeMode = overrideMode ?? mode;
    const text = (overrideText ?? inputText).trim();
    if (!text && !pendingImage) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: text || "Photo question uploaded",
      imagePreviewUrl: pendingImage?.previewUrl,
    };

    const imagePayload = pendingImage;
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setPendingImage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/buddy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text,
          mode: activeMode,
          imageBase64: imagePayload?.base64,
          imageMimeType: imagePayload?.mimeType,
        }),
      });

      const data = (await res.json()) as {
        answer?: BuddyStructuredAnswer;
        error?: string;
      };

      if (!res.ok || !data.answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            sender: "buddy",
            errorText: "Internet Slow hai, Dobara Try karo",
          },
        ]);
      } else {
        addXp(10);
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            sender: "buddy",
            structured: data.answer,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "buddy",
          errorText: "Internet Slow hai, Dobara Try karo",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!pos) return null;

  return (
    <>
      {/* FLOATING ANTIGRAVITY-STYLE ROBOT FACE PET */}
      <div
        ref={petRef}
        onPointerDown={handlePointerDown}
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          transform: `translate(${wander.dx}px, ${wander.dy}px)`,
          touchAction: "none",
        }}
        className={`fixed z-50 cursor-grab select-none active:cursor-grabbing ${
          isDragging ? "" : "transition-transform duration-[2200ms] ease-in-out"
        }`}
        role="button"
        tabIndex={0}
        aria-label="Open Buddy AI Assistant"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setChatOpen((v) => !v);
        }}
      >
        <div className="relative flex flex-col items-center">
          {/* Reference-Matched Cute Floating Robot Face SVG (White/Slate Visor + Dark Screen + Glowing Blue Pill Eyes + Red Antenna + Tiny Feet) */}
          <svg
            width="68"
            height="64"
            viewBox="0 0 88 80"
            className="drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]"
          >
            {/* Subtle Floating Shadow */}
            <ellipse cx="44" cy="76" rx="18" ry="3.5" fill="rgba(0,0,0,0.22)" />

            {/* Cute Little Antenna */}
            <line
              x1="44"
              y1="6"
              x2="44"
              y2="13"
              stroke="#E5E7EB"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="44" cy="5.5" r="3.8" fill="#D92D20" />

            {/* Side Ear Pods (Red + Dark Accent) */}
            <rect x="6" y="29" width="7" height="17" rx="3.5" fill="#D92D20" />
            <rect x="75" y="29" width="7" height="17" rx="3.5" fill="#D92D20" />

            {/* Tiny Stubby Feet */}
            <rect x="25" y="64" width="12" height="7" rx="3.5" fill="#E5E7EB" />
            <rect x="51" y="64" width="12" height="7" rx="3.5" fill="#E5E7EB" />

            {/* Outer Rounded White/Silver Robot Head Shell */}
            <rect
              x="12"
              y="12"
              width="64"
              height="52"
              rx="18"
              fill="#F8FAFC"
              stroke="#1E293B"
              strokeWidth="2.5"
            />

            {/* Inner Dark Visor Face Screen */}
            <rect
              x="18"
              y="18"
              width="52"
              height="40"
              rx="13"
              fill="#0F172A"
            />

            {/* Big Glowing Blue Pill Eyes (Blink + Track Mouse) */}
            <g
              transform={`translate(0, 35) scale(1, ${
                isBlinking ? 0.08 : 1
              }) translate(0, -35)`}
              style={{ transition: "transform 110ms ease" }}
            >
              {/* Left Glowing Blue Pill Eye */}
              <rect
                x={27.5 + eyeOffset.x}
                y={26 + eyeOffset.y}
                width="9.5"
                height="16.5"
                rx="4.75"
                fill="#38BDF8"
              />
              <circle
                cx={30.5 + eyeOffset.x}
                cy={29.5 + eyeOffset.y}
                r="1.8"
                fill="#E0F2FE"
              />

              {/* Right Glowing Blue Pill Eye */}
              <rect
                x={51 + eyeOffset.x}
                y={26 + eyeOffset.y}
                width="9.5"
                height="16.5"
                rx="4.75"
                fill="#38BDF8"
              />
              <circle
                cx={54 + eyeOffset.x}
                cy={29.5 + eyeOffset.y}
                r="1.8"
                fill="#E0F2FE"
              />
            </g>

            {/* Cute Glowing Blue Smile */}
            <path
              d="M36 47.5 Q44 53 52 47.5"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* CLEAN CHAT POPUP */}
      {chatOpen && (
        <div
          className="fixed right-3 bottom-24 z-50 flex h-[76vh] max-h-[580px] w-[calc(100vw-24px)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[#111111] bg-white shadow-2xl sm:right-6"
          role="dialog"
          aria-modal="true"
          aria-label="Buddy AI Doubt Chat"
        >
          {/* Clean Header: Buddy Name + Online Green Dot + Cross Close Button */}
          <div className="flex items-center justify-between gap-2 bg-[#0A0A0A] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              {/* Mini Robot Face Icon */}
              <svg width="30" height="28" viewBox="0 0 88 76">
                <rect
                  x="12"
                  y="10"
                  width="64"
                  height="52"
                  rx="18"
                  fill="#F8FAFC"
                />
                <rect
                  x="18"
                  y="16"
                  width="52"
                  height="40"
                  rx="13"
                  fill="#0F172A"
                />
                <rect
                  x="28"
                  y="24"
                  width="9"
                  height="15"
                  rx="4.5"
                  fill="#38BDF8"
                />
                <rect
                  x="51"
                  y="24"
                  width="9"
                  height="15"
                  rx="4.5"
                  fill="#38BDF8"
                />
                <path
                  d="M36 45 Q44 50 52 45"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-black text-white sm:text-sm">
                    Hi! Main Buddy hu - Doubt pucho
                  </p>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-500 ring-2 ring-green-500/30"
                    title="Online"
                  />
                </div>
                <p className="text-[10px] font-semibold text-white">
                  Online • Aaditya Prime Assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="rounded-lg p-1.5 text-white transition hover:bg-[#D92D20]"
              aria-label="Close Chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 4 Quick Tools inside Chat */}
          <div className="flex flex-wrap gap-1.5 border-b border-[#111111] bg-[#FAF7F2] px-3 py-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                mode === "photo"
                  ? "bg-[#D92D20] text-white"
                  : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
              }`}
            >
              <Camera className="h-3 w-3" />
              Photo se Doubt
            </button>

            <button
              type="button"
              onClick={handleVoiceInput}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                isListening
                  ? "bg-[#D92D20] text-white"
                  : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
              }`}
            >
              <Mic className="h-3 w-3" />
              Voice se Doubt
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("formula");
                if (inputText.trim()) {
                  void sendQuestion(inputText, "formula");
                } else {
                  setInputText("Is chapter ke formulas samjhao: ");
                }
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                mode === "formula"
                  ? "bg-[#D92D20] text-white"
                  : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
              }`}
            >
              <BookOpen className="h-3 w-3" />
              Formula Samjhao
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("notes");
                if (inputText.trim()) {
                  void sendQuestion(inputText, "notes");
                } else {
                  setInputText("Is topic ke short notes banao: ");
                }
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                mode === "notes"
                  ? "bg-[#D92D20] text-white"
                  : "border border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
              }`}
            >
              <FileText className="h-3 w-3" />
              Notes Banao
            </button>
          </div>

          {/* Chat Messages Area (User Right, AI Left) */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF7F2] p-3.5">
            {messages.length === 0 && (
              <div className="rounded-xl border border-[#111111] bg-white p-3.5 text-xs text-[#111111] shadow-xs">
                <p className="font-black text-[#D92D20]">
                  Hi! Main Buddy hu - Doubt pucho
                </p>
                <p className="mt-1">
                  Physics, Chemistry, Maths ya Biology ka koi bhi sawal likho,
                  photo upload karo ya mic se bolo — main Topic, Formula, Step
                  1-2-3 aur Final Answer mein solve karunga!
                </p>
              </div>
            )}

            {messages.map((msg) =>
              msg.sender === "user" ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#D92D20] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm">
                    {msg.imagePreviewUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={msg.imagePreviewUrl}
                        alt="Uploaded doubt"
                        className="mb-2 max-h-32 rounded-lg border border-white/25 object-cover"
                      />
                    )}
                    <p>{msg.text}</p>
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-[#111111] bg-white p-3.5 text-xs shadow-sm">
                    {msg.errorText ? (
                      <p className="font-bold text-[#D92D20]">
                        {msg.errorText}
                      </p>
                    ) : (
                      msg.structured && (
                        <div className="space-y-2.5">
                          <div>
                            <span className="rounded bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-extrabold text-white uppercase">
                              Topic: {msg.structured.topic}
                            </span>
                          </div>

                          {/* Formula alag Box mein */}
                          <div className="rounded-lg border border-[#D92D20] bg-red-50 px-3 py-2">
                            <p className="text-[10px] font-extrabold text-[#D92D20] uppercase">
                              Formula
                            </p>
                            <p className="mt-0.5 font-mono text-xs font-bold text-[#111111]">
                              {msg.structured.formula}
                            </p>
                          </div>

                          <div className="space-y-1.5 text-[#111111]">
                            <p>
                              <strong className="text-[#111111]">Step 1: </strong>
                              {msg.structured.step1}
                            </p>
                            <p>
                              <strong className="text-[#111111]">Step 2: </strong>
                              {msg.structured.step2}
                            </p>
                            <p>
                              <strong className="text-[#111111]">Step 3: </strong>
                              {msg.structured.step3}
                            </p>
                          </div>

                          <div className="rounded-lg bg-[#0A0A0A] px-3 py-2 text-white">
                            <span className="font-extrabold text-[#D92D20]">
                              Final Answer:{" "}
                            </span>
                            <span className="font-bold">
                              {msg.structured.finalAnswer}
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#111111] bg-white px-3.5 py-2.5 text-xs font-bold text-[#111111]">
                  Buddy soch raha hai...
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Pending Image Preview / Voice Note */}
          {(pendingImage || voiceNote) && (
            <div className="flex items-center justify-between border-t border-[#111111] bg-white px-3 py-1.5 text-[11px]">
              {pendingImage ? (
                <div className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pendingImage.previewUrl}
                    alt="Preview"
                    className="h-8 w-8 rounded border border-[#111111] object-cover"
                  />
                  <span className="font-bold text-[#111111]">Photo attached</span>
                </div>
              ) : (
                <span className="font-bold text-[#D92D20]">{voiceNote}</span>
              )}
              <button
                type="button"
                onClick={() => {
                  setPendingImage(null);
                  setVoiceNote(null);
                }}
                className="text-[#111111] hover:text-[#D92D20]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Bottom Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion();
            }}
            className="flex items-center gap-1.5 border-t border-[#111111] bg-white p-2.5"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl border border-[#111111] bg-white p-2 text-[#111111] hover:bg-[#FAF7F2]"
              title="Photo Upload"
              aria-label="Photo Upload"
            >
              <Camera className="h-4 w-4 text-[#D92D20]" />
            </button>

            <button
              type="button"
              onClick={handleVoiceInput}
              className={`rounded-xl border p-2 transition ${
                isListening
                  ? "border-[#D92D20] bg-[#D92D20] text-white"
                  : "border-[#111111] bg-white text-[#111111] hover:bg-[#FAF7F2]"
              }`}
              title="Mic Button"
              aria-label="Mic Button"
            >
              {isListening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4 text-[#D92D20]" />
              )}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Apna Doubt likho..."
              className="min-w-0 flex-1 rounded-xl border border-[#111111] bg-[#FAF7F2] px-3 py-2 text-xs font-semibold text-[#111111] placeholder:text-[#111111]"
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#D92D20] p-2 text-white transition hover:bg-[#B91C1C] disabled:opacity-50"
              aria-label="Send Doubt"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
