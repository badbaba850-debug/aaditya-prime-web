"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  Bell,
  CheckCircle2,
  CreditCard,
  Edit3,
  FileText,
  Globe,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import type {
  AdminNotice,
  CouponRecord,
  DashboardStats,
  DbUser,
  ExamType,
  MockTest,
  PaymentRecord,
  PricingPlan,
  Question,
  SiteSettings,
  SubjectName,
} from "@/types/test";

type AdminTab =
  | "dashboard"
  | "tests"
  | "users"
  | "pricing"
  | "website";

interface AdminOverview {
  stats: DashboardStats;
  tests: MockTest[];
  users: DbUser[];
  payments: PaymentRecord[];
  plans: PricingPlan[];
  coupons: CouponRecord[];
  notices: AdminNotice[];
  settings: SiteSettings;
}

const ALL_SUBJECTS: SubjectName[] = ["Physics", "Chemistry", "Maths", "Biology"];

export function AdminClient() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [data, setData] = useState<AdminOverview | null>(null);

  // Create / Edit Test state
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [tTitle, setTTitle] = useState("");
  const [tSubtitle, setTSubtitle] = useState("");
  const [tExam, setTExam] = useState<ExamType>("JEE");
  const [tPaperType, setTPaperType] = useState<"Mock" | "PYQ">("Mock");
  const [tDifficulty, setTDifficulty] = useState<
    "Moderate" | "NTA Level" | "NCERT Focused"
  >("NTA Level");
  const [tMinutes, setTMinutes] = useState(180);
  const [tPrice, setTPrice] = useState(0);
  const [tSubjects, setTSubjects] = useState<SubjectName[]>([
    "Physics",
    "Chemistry",
    "Maths",
  ]);

  // Question Manager state
  const [selectedTestId, setSelectedTestId] = useState<string>("");
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(
    null
  );
  const [qSubject, setQSubject] = useState<SubjectName>("Physics");
  const [qTopic, setQTopic] = useState("");
  const [qText, setQText] = useState("");
  const [qOpt0, setQOpt0] = useState("");
  const [qOpt1, setQOpt1] = useState("");
  const [qOpt2, setQOpt2] = useState("");
  const [qOpt3, setQOpt3] = useState("");
  const [qCorrect, setQCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [qExp, setQExp] = useState("");
  const [qMarks, setQMarks] = useState(4);

  // Plan editor state
  const [planDrafts, setPlanDrafts] = useState<Record<string, PricingPlan>>({});

  // Coupon form state
  const [cCode, setCCode] = useState("");
  const [cDiscount, setCDiscount] = useState(20);
  const [cExpiry, setCExpiry] = useState("");

  // Website Control state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>({
    brandName: "Aaditya Prime",
    logoLetter: "A",
    tagline: "Padho Prime. Jeeto Prime.",
    heroHeadline: "JEE 2026 - Aaditya Prime",
    heroSubheadline: "JEE + NEET, Sab Kuch Ek Hi Jagah.",
    announcementText: "",
  });

  // Notice form state
  const [nTitle, setNTitle] = useState("");
  const [nMessage, setNMessage] = useState("");

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      if (!res.ok) return;
      const json = (await res.json()) as AdminOverview;
      setData(json);
      setSettingsDraft(json.settings);
      const drafts: Record<string, PricingPlan> = {};
      for (const p of json.plans) drafts[p.id] = { ...p };
      setPlanDrafts(drafts);
      setSelectedTestId((prev) => {
        if (prev && json.tests.some((t) => t.id === prev)) return prev;
        return json.tests[0]?.id ?? "";
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const json = (await res.json()) as {
          authenticated?: boolean;
          email?: string;
        };
        if (json.authenticated) {
          setAuthed(true);
          setAdminEmail(json.email ?? "");
          await loadOverview();
        }
      } finally {
        setCheckingAuth(false);
      }
    };
    void check();
  }, [loadOverview]);

  const notifySiteChanged = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("aaditya-site-changed"));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const json = (await res.json()) as {
        authenticated?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !json.authenticated) {
        setAuthError(json.error ?? "Galat Email ya Password!");
        return;
      }
      setAuthed(true);
      setAdminEmail(json.email ?? emailInput.trim());
      setPasswordInput("");
      await loadOverview();
    } catch {
      setAuthError("Server se connect nahi ho paya.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
    setData(null);
    setEmailInput("");
    setPasswordInput("");
  };

  const resetTestForm = () => {
    setEditingTestId(null);
    setTTitle("");
    setTSubtitle("");
    setTExam("JEE");
    setTPaperType("Mock");
    setTDifficulty("NTA Level");
    setTMinutes(180);
    setTPrice(0);
    setTSubjects(["Physics", "Chemistry", "Maths"]);
  };

  const startEditTest = (test: MockTest) => {
    setEditingTestId(test.id);
    setTTitle(test.title);
    setTSubtitle(test.subtitle);
    setTExam(test.exam);
    setTPaperType(test.paperType ?? "Mock");
    setTDifficulty(test.difficulty);
    setTMinutes(Math.max(1, Math.round(test.durationSeconds / 60)));
    setTPrice(test.price ?? 0);
    setTSubjects(test.subjects);
    setFeedback(`Editing test: ${test.title}`);
  };

  const toggleSubjectSelection = (sub: SubjectName) => {
    setTSubjects((prev) =>
      prev.includes(sub)
        ? prev.length > 1
          ? prev.filter((s) => s !== sub)
          : prev
        : [...prev, sub]
    );
  };

  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) {
      setFeedback("Test ka title zaroori hai.");
      return;
    }

    if (editingTestId) {
      const res = await fetch("/api/admin/tests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit_test",
          testId: editingTestId,
          title: tTitle.trim(),
          subtitle: tSubtitle.trim(),
          exam: tExam,
          paperType: tPaperType,
          difficulty: tDifficulty,
          durationMinutes: tMinutes,
          price: tPrice,
          subjects: tSubjects,
        }),
      });
      if (res.ok) {
        setFeedback("Test update ho gaya!");
        resetTestForm();
        await loadOverview();
        notifySiteChanged();
      }
      return;
    }

    const res = await fetch("/api/admin/tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_test",
        title: tTitle.trim(),
        subtitle: tSubtitle.trim(),
        exam: tExam,
        paperType: tPaperType,
        difficulty: tDifficulty,
        durationMinutes: tMinutes,
        price: tPrice,
        isActive: true,
        subjects: tSubjects,
      }),
    });
    const json = (await res.json()) as { test?: MockTest; error?: string };
    if (res.ok && json.test) {
      setSelectedTestId(json.test.id);
      resetTestForm();
      setFeedback(`"${json.test.title}" add ho gaya aur website par live hai!`);
      await loadOverview();
      notifySiteChanged();
    } else {
      setFeedback(json.error ?? "Test save nahi ho paya.");
    }
  };

  const handleToggleTestActive = async (test: MockTest) => {
    const nextActive = test.isActive === false;
    const res = await fetch("/api/admin/tests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "edit_test",
        testId: test.id,
        isActive: nextActive,
      }),
    });
    if (res.ok) {
      setFeedback(
        `"${test.title}" ab ${nextActive ? "ON (Live)" : "OFF (Hidden)"} hai.`
      );
      await loadOverview();
      notifySiteChanged();
    }
  };

  const handleDeleteTest = async (testId: string) => {
    const res = await fetch(
      `/api/admin/tests?testId=${encodeURIComponent(testId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (editingTestId === testId) resetTestForm();
      setFeedback("Test delete ho gaya.");
      await loadOverview();
      notifySiteChanged();
    }
  };

  const resetQuestionForm = () => {
    setEditingQuestionId(null);
    setQTopic("");
    setQText("");
    setQOpt0("");
    setQOpt1("");
    setQOpt2("");
    setQOpt3("");
    setQCorrect(0);
    setQExp("");
    setQMarks(4);
  };

  const startEditQuestion = (q: Question) => {
    setEditingQuestionId(q.id);
    setQSubject(q.subject);
    setQTopic(q.topic);
    setQText(q.text);
    setQOpt0(q.options[0]);
    setQOpt1(q.options[1]);
    setQOpt2(q.options[2]);
    setQOpt3(q.options[3]);
    setQCorrect(q.correctIndex);
    setQExp(q.explanation);
    setQMarks(q.marks ?? 4);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTestId) {
      setFeedback("Pehle ek test select ya create karo.");
      return;
    }
    if (
      !qText.trim() ||
      !qOpt0.trim() ||
      !qOpt1.trim() ||
      !qOpt2.trim() ||
      !qOpt3.trim()
    ) {
      setFeedback("Question aur charon options (A, B, C, D) zaroori hain.");
      return;
    }

    if (editingQuestionId) {
      const res = await fetch("/api/admin/tests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit_question",
          testId: selectedTestId,
          questionId: editingQuestionId,
          question: {
            subject: qSubject,
            topic: qTopic.trim() || "General",
            text: qText.trim(),
            options: [
              qOpt0.trim(),
              qOpt1.trim(),
              qOpt2.trim(),
              qOpt3.trim(),
            ],
            correctIndex: qCorrect,
            explanation: qExp.trim() || "Official solution.",
            marks: qMarks,
          },
        }),
      });
      if (res.ok) {
        resetQuestionForm();
        setFeedback("Question update ho gaya!");
        await loadOverview();
        notifySiteChanged();
      }
      return;
    }

    const res = await fetch("/api/admin/tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_question",
        testId: selectedTestId,
        question: {
          subject: qSubject,
          topic: qTopic.trim() || "General",
          text: qText.trim(),
          options: [qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()],
          correctIndex: qCorrect,
          explanation: qExp.trim() || "Official solution.",
          marks: qMarks,
        },
      }),
    });
    if (res.ok) {
      resetQuestionForm();
      setFeedback("Naya question test me add ho gaya!");
      await loadOverview();
      notifySiteChanged();
    }
  };

  const handleDeleteQuestion = async (testId: string, questionId: string) => {
    const res = await fetch(
      `/api/admin/tests?testId=${encodeURIComponent(testId)}&questionId=${encodeURIComponent(questionId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      if (editingQuestionId === questionId) resetQuestionForm();
      setFeedback("Question delete ho gaya.");
      await loadOverview();
      notifySiteChanged();
    }
  };

  const handleToggleUserPlan = async (u: DbUser) => {
    const nextPlan = u.plan === "Pro" ? "Free" : "Pro";
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, plan: nextPlan }),
    });
    if (res.ok) {
      setFeedback(`${u.name} ab ${nextPlan} user hai.`);
      await loadOverview();
    }
  };

  const handleToggleUserBlock = async (u: DbUser) => {
    const nextBlocked = !u.isBlocked;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, isBlocked: nextBlocked }),
    });
    if (res.ok) {
      setFeedback(
        `${u.name} ko ${nextBlocked ? "Block" : "Unblock"} kar diya gaya.`
      );
      await loadOverview();
    }
  };

  const handleSavePlan = async (planId: string) => {
    const draft = planDrafts[planId];
    if (!draft) return;
    const res = await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId,
        name: draft.name,
        priceNumber: draft.priceNumber,
        period: draft.period,
        badge: draft.badge ?? "",
        description: draft.description,
        ctaLabel: draft.ctaLabel,
      }),
    });
    if (res.ok) {
      setFeedback(`${draft.name} plan update ho gaya!`);
      await loadOverview();
      notifySiteChanged();
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim() || !cExpiry) {
      setFeedback("Coupon code aur expiry date daalein.");
      return;
    }
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: cCode.trim().toUpperCase(),
        discountPercent: cDiscount,
        expiryDate: cExpiry,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (res.ok) {
      setCCode("");
      setCDiscount(20);
      setCExpiry("");
      setFeedback("Coupon code ban gaya!");
      await loadOverview();
    } else {
      setFeedback(json.error ?? "Coupon save nahi ho paya.");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const res = await fetch(
      `/api/admin/coupons?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setFeedback("Coupon delete ho gaya.");
      await loadOverview();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) {
      setFeedback("Website settings update ho gayi!");
      await loadOverview();
      notifySiteChanged();
    }
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nTitle.trim() || !nMessage.trim()) return;
    const res = await fetch("/api/admin/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: nTitle.trim(), message: nMessage.trim() }),
    });
    if (res.ok) {
      setNTitle("");
      setNMessage("");
      setFeedback("Notice publish ho gaya!");
      await loadOverview();
      notifySiteChanged();
    }
  };

  const handleDeleteNotice = async (id: string) => {
    const res = await fetch(
      `/api/admin/notices?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setFeedback("Notice delete ho gaya.");
      await loadOverview();
      notifySiteChanged();
    }
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sm font-bold text-[#111111]">
        Checking Admin Session...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/10 sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0A0A0A] text-[#D92D20]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center text-2xl font-black text-[#D92D20]">
            Admin Login Only
          </h1>
          <p className="mt-1 text-center text-xs font-semibold text-[#111111]">
            Sirf Admin Email aur Password se hi `/admin` panel khulega.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#111111] uppercase">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter admin email"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#111111] uppercase">
                Password
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
              />
            </div>

            {authError && (
              <p className="rounded-lg border border-[#D92D20] bg-red-50 px-3 py-2 text-xs font-bold text-[#D92D20]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-[#D92D20] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C] disabled:opacity-60"
            >
              {authLoading ? "Checking..." : "Unlock Admin Panel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const stats = data?.stats ?? {
    totalUsers: 0,
    totalAttempts: 0,
    totalRevenue: 0,
    proUsers: 0,
    activeTests: 0,
  };
  const tests = data?.tests ?? [];
  const users = data?.users ?? [];
  const payments = data?.payments ?? [];
  const plans = data?.plans ?? [];
  const coupons = data?.coupons ?? [];
  const notices = data?.notices ?? [];
  const activeTestObj = tests.find((t) => t.id === selectedTestId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Black Top Control Header */}
      <div className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-5 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D92D20] bg-[#111111] px-3 py-1 text-xs font-bold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D92D20]" />
              Admin Control Center • {adminEmail}
            </div>
            <h1 className="mt-3 text-2xl font-black text-[#D92D20] sm:text-4xl">
              {settingsDraft.brandName} — Admin Panel
            </h1>
            <p className="mt-1 text-xs text-white sm:text-sm">
              Real Database connected — yahan jo add ya update karoge wahi
              website par turant live dikhega.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D92D20] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
          >
            <LogOut className="h-4 w-4" />
            Admin Logout
          </button>
        </div>

        {/* Mobile-friendly Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "tests", label: "Test Control", icon: FileText },
              { id: "users", label: "Users Control", icon: Users },
              { id: "pricing", label: "Pricing & Coupons", icon: CreditCard },
              { id: "website", label: "Website Control", icon: Globe },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:px-4 sm:py-2.5 sm:text-sm ${
                  tab === item.id
                    ? "bg-[#D92D20] text-white"
                    : "border border-white/30 bg-[#111111] text-white hover:bg-white hover:text-[#111111]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#111111] bg-[#0A0A0A] px-4 py-3 text-xs font-extrabold text-white">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="rounded bg-[#D92D20] px-2 py-0.5 text-[11px] font-bold text-white"
          >
            OK
          </button>
        </div>
      )}

      {/* TAB 1: DASHBOARD */}
      {tab === "dashboard" && (
        <div className="mt-6 space-y-6">
          {/* 4 Black Dashboard Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total Users", value: stats.totalUsers },
              { label: "Total Tests Attempted", value: stats.totalAttempts },
              { label: "Total Revenue", value: `₹${stats.totalRevenue}` },
              { label: "Pro Users", value: stats.proUsers },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-[#111111] bg-[#0A0A0A] p-5 text-white shadow-md"
              >
                <p className="text-xs font-bold text-white uppercase">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-black text-[#D92D20]">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Recent Payments List */}
          <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
            <h2 className="text-lg font-black text-[#D92D20]">
              Recent Payments ({payments.length})
            </h2>
            {payments.length === 0 ? (
              <p className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] py-8 text-center text-sm font-bold text-[#111111]">
                No Data Yet
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {payments.slice(0, 10).map((pay) => (
                  <div
                    key={pay.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#111111] bg-[#FAF7F2] px-4 py-3 text-xs sm:text-sm"
                  >
                    <div>
                      <p className="font-extrabold text-[#111111]">
                        {pay.userName} • +91 {pay.userPhone}
                      </p>
                      <p className="font-semibold text-[#111111]">
                        {pay.planName}
                        {pay.couponCode ? ` • Coupon: ${pay.couponCode}` : ""}
                      </p>
                    </div>
                    <span className="rounded-lg bg-[#D92D20] px-3 py-1 text-xs font-extrabold text-white">
                      ₹{pay.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TEST CONTROL */}
      {tab === "tests" && (
        <div className="mt-6 space-y-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Add / Edit Test Form */}
            <form
              onSubmit={handleSaveTest}
              className="space-y-3 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-[#D92D20]">
                  {editingTestId ? "Edit Test" : "+ Add New Test"}
                </h2>
                {editingTestId && (
                  <button
                    type="button"
                    onClick={resetTestForm}
                    className="rounded-lg border border-[#111111] px-2.5 py-1 text-xs font-bold text-[#111111]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                placeholder="Test Title (e.g. JEE Main Full Test 1)"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
              />
              <input
                type="text"
                value={tSubtitle}
                onChange={(e) => setTSubtitle(e.target.value)}
                placeholder="Subtitle (e.g. Full Syllabus PCM)"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder:text-[#111111]"
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={tExam}
                  onChange={(e) => setTExam(e.target.value as ExamType)}
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2.5 text-sm font-bold text-[#111111]"
                >
                  <option value="JEE">JEE</option>
                  <option value="NEET">NEET</option>
                </select>
                <select
                  value={tPaperType}
                  onChange={(e) =>
                    setTPaperType(e.target.value as "Mock" | "PYQ")
                  }
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2.5 text-sm font-bold text-[#111111]"
                >
                  <option value="Mock">Mock Test</option>
                  <option value="PYQ">PYQ Paper</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#111111]">
                    Duration (Min)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={360}
                    value={tMinutes}
                    onChange={(e) => setTMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#111111] bg-white px-3 py-2 text-sm font-bold text-[#111111]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#111111]">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tPrice}
                    onChange={(e) => setTPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#111111] bg-white px-3 py-2 text-sm font-bold text-[#111111]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#111111]">
                    Level
                  </label>
                  <select
                    value={tDifficulty}
                    onChange={(e) =>
                      setTDifficulty(
                        e.target.value as
                          | "Moderate"
                          | "NTA Level"
                          | "NCERT Focused"
                      )
                    }
                    className="w-full rounded-xl border border-[#111111] bg-white px-2 py-2 text-xs font-bold text-[#111111]"
                  >
                    <option value="NTA Level">NTA Level</option>
                    <option value="Moderate">Moderate</option>
                    <option value="NCERT Focused">NCERT Focused</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#111111]">
                  Subjects
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_SUBJECTS.map((sub) => {
                    const active = tSubjects.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSubjectSelection(sub)}
                        className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                          active
                            ? "bg-[#0A0A0A] text-white"
                            : "border border-[#111111] bg-white text-[#111111]"
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D92D20] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#B91C1C]"
              >
                <Plus className="h-4 w-4" />
                {editingTestId ? "Update Test" : "Create Test"}
              </button>
            </form>

            {/* All Tests List */}
            <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-7">
              <h2 className="text-lg font-black text-[#D92D20]">
                Saare Tests ({tests.length})
              </h2>
              {tests.length === 0 ? (
                <p className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] py-10 text-center text-sm font-bold text-[#111111]">
                  No Data Yet — Left side se pehla test banayein.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {tests.map((t) => {
                    const isOn = t.isActive !== false;
                    return (
                      <div
                        key={t.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              {t.exam} • {t.paperType ?? "Mock"}
                            </span>
                            <span className="rounded bg-[#D92D20] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              {(t.price ?? 0) === 0 ? "FREE" : `₹${t.price}`}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 text-[10px] font-extrabold ${
                                isOn
                                  ? "border-[#111111] bg-white text-[#111111]"
                                  : "border-[#D92D20] bg-red-50 text-[#D92D20]"
                              }`}
                            >
                              {isOn ? "ON" : "OFF"}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm font-extrabold text-[#111111]">
                            {t.title}
                          </p>
                          <p className="text-xs font-semibold text-[#111111]">
                            {t.totalQuestions} Qs • {t.totalMarks} Marks •{" "}
                            {Math.round(t.durationSeconds / 60)} Min •{" "}
                            {t.subjects.join(", ")}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleTestActive(t)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                              isOn
                                ? "bg-[#0A0A0A] text-white"
                                : "bg-[#D92D20] text-white"
                            }`}
                          >
                            {isOn ? "Turn OFF" : "Turn ON"}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditTest(t)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-extrabold text-[#111111] hover:bg-[#FAF7F2]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedTestId(t.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-extrabold text-[#111111] hover:bg-[#FAF7F2]"
                          >
                            <HelpCircle className="h-3.5 w-3.5" />
                            Questions
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTest(t.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#D92D20] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Question Add / Edit / Delete inside Selected Test */}
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveQuestion}
              className="space-y-3 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-[#D92D20]">
                  {editingQuestionId
                    ? "Edit Question"
                    : "+ Add Question inside Test"}
                </h3>
                {editingQuestionId && (
                  <button
                    type="button"
                    onClick={resetQuestionForm}
                    className="rounded-lg border border-[#111111] px-2.5 py-1 text-xs font-bold text-[#111111]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <select
                value={selectedTestId}
                onChange={(e) => setSelectedTestId(e.target.value)}
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2.5 text-sm font-bold text-[#111111]"
              >
                {tests.length === 0 ? (
                  <option value="">Pehle upar ek test banayein</option>
                ) : (
                  tests.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.totalQuestions} Qs)
                    </option>
                  ))
                )}
              </select>

              <div className="grid grid-cols-3 gap-2.5">
                <select
                  value={qSubject}
                  onChange={(e) => setQSubject(e.target.value as SubjectName)}
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111]"
                >
                  {ALL_SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={qTopic}
                  onChange={(e) => setQTopic(e.target.value)}
                  placeholder="Chapter / Topic"
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={qMarks}
                  onChange={(e) => setQMarks(Number(e.target.value))}
                  placeholder="Marks"
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111]"
                  title="Question Marks"
                />
              </div>

              <textarea
                rows={2}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Question likho..."
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-medium text-[#111111] placeholder:text-[#111111]"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={qOpt0}
                  onChange={(e) => setQOpt0(e.target.value)}
                  placeholder="Option A"
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
                />
                <input
                  type="text"
                  value={qOpt1}
                  onChange={(e) => setQOpt1(e.target.value)}
                  placeholder="Option B"
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
                />
                <input
                  type="text"
                  value={qOpt2}
                  onChange={(e) => setQOpt2(e.target.value)}
                  placeholder="Option C"
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
                />
                <input
                  type="text"
                  value={qOpt3}
                  onChange={(e) => setQOpt3(e.target.value)}
                  placeholder="Option D"
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={qCorrect}
                  onChange={(e) =>
                    setQCorrect(Number(e.target.value) as 0 | 1 | 2 | 3)
                  }
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-bold text-[#111111]"
                >
                  <option value={0}>Correct: Option A</option>
                  <option value={1}>Correct: Option B</option>
                  <option value={2}>Correct: Option C</option>
                  <option value={3}>Correct: Option D</option>
                </select>
                <input
                  type="text"
                  value={qExp}
                  onChange={(e) => setQExp(e.target.value)}
                  placeholder="Solution / Explanation"
                  className="rounded-xl border border-[#111111] bg-white px-3 py-2 text-xs font-medium text-[#111111] placeholder:text-[#111111]"
                />
              </div>

              <button
                type="submit"
                disabled={!selectedTestId}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D92D20] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#B91C1C] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {editingQuestionId ? "Update Question" : "Save Question"}
              </button>
            </form>

            <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-6">
              <h3 className="text-lg font-black text-[#D92D20]">
                Questions in Selected Test ({activeTestObj?.questions.length ?? 0})
              </h3>
              {!activeTestObj || activeTestObj.questions.length === 0 ? (
                <p className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] py-10 text-center text-sm font-bold text-[#111111]">
                  No Data Yet
                </p>
              ) : (
                <div className="mt-4 max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                  {activeTestObj.questions.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[#111111] bg-[#FAF7F2] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="rounded bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-extrabold text-white">
                            Q{q.questionNumber} • {q.subject} • +{q.marks ?? 4}M
                          </span>
                          <p className="mt-1.5 text-xs font-bold text-[#111111]">
                            {q.text}
                          </p>
                          <p className="mt-1 text-[11px] font-semibold text-[#D92D20]">
                            Ans: {["A", "B", "C", "D"][q.correctIndex]} —{" "}
                            {q.options[q.correctIndex]}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditQuestion(q)}
                            className="rounded-lg border border-[#111111] bg-white px-2.5 py-1 text-xs font-extrabold text-[#111111]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteQuestion(activeTestObj.id, q.id)
                            }
                            className="rounded-lg bg-[#D92D20] px-2.5 py-1 text-xs font-extrabold text-white"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: USERS CONTROL */}
      {tab === "users" && (
        <div className="mt-6 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
          <h2 className="text-lg font-black text-[#D92D20]">
            Registered Users ({users.length})
          </h2>
          {users.length === 0 ? (
            <p className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] py-10 text-center text-sm font-bold text-[#111111]">
              No Data Yet
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-black text-[#111111]">
                        {u.name}
                      </p>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-extrabold text-white ${
                          u.plan === "Pro" ? "bg-[#D92D20]" : "bg-[#0A0A0A]"
                        }`}
                      >
                        {u.plan}
                      </span>
                      {u.isBlocked && (
                        <span className="rounded border border-[#D92D20] bg-red-50 px-2 py-0.5 text-[10px] font-extrabold text-[#D92D20]">
                          BLOCKED
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#111111]">
                      +91 {u.phone} • Class: {u.studentClass} • XP: {u.xp}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleUserPlan(u)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold text-white ${
                        u.plan === "Pro" ? "bg-[#0A0A0A]" : "bg-[#D92D20]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {u.plan === "Pro" ? "Make Free" : "Make Pro"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleUserBlock(u)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-extrabold ${
                        u.isBlocked
                          ? "border-[#111111] bg-white text-[#111111]"
                          : "border-[#D92D20] bg-[#D92D20] text-white"
                      }`}
                    >
                      <Ban className="h-3.5 w-3.5" />
                      {u.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PRICING + COUPONS + PAYMENTS */}
      {tab === "pricing" && (
        <div className="mt-6 space-y-8">
          {/* Edit Plans */}
          <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5">
            <h2 className="text-lg font-black text-[#D92D20]">
              Pricing Plans Control
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {plans.map((p) => {
                const draft = planDrafts[p.id] ?? p;
                return (
                  <div
                    key={p.id}
                    className="space-y-2.5 rounded-xl border border-[#111111] bg-[#FAF7F2] p-4"
                  >
                    <label className="block text-[11px] font-bold text-[#111111]">
                      Plan Name
                    </label>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) =>
                        setPlanDrafts((prev) => ({
                          ...prev,
                          [p.id]: { ...draft, name: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-extrabold text-[#111111]"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-[#111111]">
                          Price (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={draft.priceNumber}
                          onChange={(e) =>
                            setPlanDrafts((prev) => ({
                              ...prev,
                              [p.id]: {
                                ...draft,
                                priceNumber: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-extrabold text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#111111]">
                          Period
                        </label>
                        <input
                          type="text"
                          value={draft.period}
                          onChange={(e) =>
                            setPlanDrafts((prev) => ({
                              ...prev,
                              [p.id]: { ...draft, period: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
                        />
                      </div>
                    </div>

                    <label className="block text-[11px] font-bold text-[#111111]">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={draft.description}
                      onChange={(e) =>
                        setPlanDrafts((prev) => ({
                          ...prev,
                          [p.id]: { ...draft, description: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-[#111111] bg-white px-3 py-1.5 text-xs font-medium text-[#111111]"
                    />

                    <button
                      type="button"
                      onClick={() => handleSavePlan(p.id)}
                      className="w-full rounded-lg bg-[#D92D20] py-2 text-xs font-extrabold text-white hover:bg-[#B91C1C]"
                    >
                      Save Plan
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Coupon Manager + All Payments */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-5">
              <h3 className="flex items-center gap-2 text-lg font-black text-[#D92D20]">
                <Tag className="h-5 w-5" />
                Coupon Codes ({coupons.length})
              </h3>

              <form onSubmit={handleAddCoupon} className="mt-4 space-y-3">
                <input
                  type="text"
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value.toUpperCase())}
                  placeholder="Code (e.g. PRIME20)"
                  className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-bold text-[#111111] placeholder:text-[#111111]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#111111]">
                      Discount %
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={cDiscount}
                      onChange={(e) => setCDiscount(Number(e.target.value))}
                      className="w-full rounded-xl border border-[#111111] bg-white px-3 py-2 text-sm font-bold text-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#111111]">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      value={cExpiry}
                      onChange={(e) => setCExpiry(e.target.value)}
                      className="w-full rounded-xl border border-[#111111] bg-white px-3 py-2 text-sm font-bold text-[#111111]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#D92D20] py-2.5 text-sm font-extrabold text-white hover:bg-[#B91C1C]"
                >
                  + Create Coupon
                </button>
              </form>

              <div className="mt-5 space-y-2">
                {coupons.length === 0 ? (
                  <p className="rounded-xl border border-[#111111] bg-[#FAF7F2] py-6 text-center text-xs font-bold text-[#111111]">
                    No Data Yet
                  </p>
                ) : (
                  coupons.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl border border-[#111111] bg-[#FAF7F2] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-black text-[#111111]">
                          {c.code} — {c.discountPercent}% OFF
                        </p>
                        <p className="font-semibold text-[#111111]">
                          Expires: {c.expiryDate}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(c.id)}
                        className="rounded-lg bg-[#D92D20] px-2.5 py-1 font-extrabold text-white"
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-7">
              <h3 className="text-lg font-black text-[#D92D20]">
                Saari Payments ({payments.length})
              </h3>
              {payments.length === 0 ? (
                <p className="mt-4 rounded-xl border border-[#111111] bg-[#FAF7F2] py-10 text-center text-sm font-bold text-[#111111]">
                  No Data Yet
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {payments.map((pay) => (
                    <div
                      key={pay.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#111111] bg-[#FAF7F2] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-[#111111]">
                          {pay.userName} (+91 {pay.userPhone})
                        </p>
                        <p className="font-semibold text-[#111111]">
                          {pay.planName} • Original ₹{pay.originalAmount}
                          {pay.couponCode
                            ? ` • Coupon ${pay.couponCode} (-${pay.discountPercent}%)`
                            : ""}
                        </p>
                      </div>
                      <span className="rounded-lg bg-[#0A0A0A] px-3 py-1 font-extrabold text-white">
                        Paid ₹{pay.amount}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: WEBSITE CONTROL */}
      {tab === "website" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSettings}
            className="space-y-3 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-6"
          >
            <h2 className="text-lg font-black text-[#D92D20]">
              Homepage, Logo &amp; Announcement Control
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#111111]">
                  Logo Letter
                </label>
                <input
                  type="text"
                  maxLength={2}
                  value={settingsDraft.logoLetter}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({
                      ...s,
                      logoLetter: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#111111] bg-white px-3 py-2 text-sm font-black text-[#111111]"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#111111]">
                  Website Name
                </label>
                <input
                  type="text"
                  value={settingsDraft.brandName}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({
                      ...s,
                      brandName: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-bold text-[#111111]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#111111]">
                Tagline
              </label>
              <input
                type="text"
                value={settingsDraft.tagline}
                onChange={(e) =>
                  setSettingsDraft((s) => ({ ...s, tagline: e.target.value }))
                }
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#111111]">
                Homepage Headline
              </label>
              <input
                type="text"
                value={settingsDraft.heroHeadline}
                onChange={(e) =>
                  setSettingsDraft((s) => ({
                    ...s,
                    heroHeadline: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-bold text-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#111111]">
                Homepage Subheadline
              </label>
              <input
                type="text"
                value={settingsDraft.heroSubheadline}
                onChange={(e) =>
                  setSettingsDraft((s) => ({
                    ...s,
                    heroSubheadline: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#111111]">
                Announcement Banner (Khali chhodo agar hide karna hai)
              </label>
              <input
                type="text"
                value={settingsDraft.announcementText}
                onChange={(e) =>
                  setSettingsDraft((s) => ({
                    ...s,
                    announcementText: e.target.value,
                  }))
                }
                placeholder="e.g. New JEE 2026 Batch Live!"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#D92D20] py-3 text-sm font-extrabold text-white hover:bg-[#B91C1C]"
            >
              Save Website Settings
            </button>
          </form>

          {/* Notices */}
          <div className="space-y-4 rounded-2xl border border-[#111111] bg-white p-6 shadow-md shadow-black/5 lg:col-span-6">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#D92D20]">
              <Bell className="h-5 w-5" />
              Notice Board ({notices.length})
            </h2>

            <form onSubmit={handleAddNotice} className="space-y-2.5">
              <input
                type="text"
                value={nTitle}
                onChange={(e) => setNTitle(e.target.value)}
                placeholder="Notice Title"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-semibold text-[#111111] placeholder:text-[#111111]"
              />
              <textarea
                rows={2}
                value={nMessage}
                onChange={(e) => setNMessage(e.target.value)}
                placeholder="Notice Message"
                className="w-full rounded-xl border border-[#111111] bg-white px-3.5 py-2 text-sm font-medium text-[#111111] placeholder:text-[#111111]"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#D92D20] py-2.5 text-sm font-extrabold text-white hover:bg-[#B91C1C]"
              >
                + Publish Notice
              </button>
            </form>

            <div className="space-y-2.5 pt-2">
              {notices.length === 0 ? (
                <p className="rounded-xl border border-[#111111] bg-[#FAF7F2] py-6 text-center text-xs font-bold text-[#111111]">
                  No Data Yet
                </p>
              ) : (
                notices.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#111111] bg-[#FAF7F2] p-3.5"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">
                        {n.title}
                      </p>
                      <p className="mt-1 text-xs text-[#111111]">
                        {n.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNotice(n.id)}
                      className="shrink-0 rounded-lg bg-[#D92D20] px-2.5 py-1 text-xs font-extrabold text-white"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
