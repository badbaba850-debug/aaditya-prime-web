import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { MARKING_SCHEME } from "@/lib/marking";
import {
  mutateDb,
  recomputeTestTotals,
  syncTestToSupabase,
} from "@/lib/serverDb";
import type { ExamType, MockTest, Question, SubjectName } from "@/types/test";

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action?: "create_test" | "add_question";
      testId?: string;
      title?: string;
      subtitle?: string;
      exam?: ExamType;
      paperType?: "Mock" | "PYQ";
      pyqLevel?: "JEE Main" | "JEE Advanced" | "NEET UG";
      yearLabel?: string;
      difficulty?: "Moderate" | "NTA Level" | "NCERT Focused";
      durationMinutes?: number;
      price?: number;
      isActive?: boolean;
      subjects?: SubjectName[];
      question?: {
        subject: SubjectName;
        topic: string;
        text: string;
        options: [string, string, string, string];
        correctIndex: 0 | 1 | 2 | 3;
        explanation: string;
        marks?: number;
      };
    };

    if (body.action === "add_question" && body.testId && body.question) {
      const qInput = body.question;
      const result = await mutateDb((db) => {
        const idx = db.tests.findIndex((t) => t.id === body.testId);
        if (idx === -1) return null;
        const target = db.tests[idx];
        const newQ: Question = {
          id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          questionNumber: target.questions.length + 1,
          subject: qInput.subject || "Physics",
          topic: qInput.topic?.trim() || "General",
          text: qInput.text.trim(),
          options: qInput.options,
          correctIndex: qInput.correctIndex,
          explanation: qInput.explanation?.trim() || "Official solution.",
          marks: Math.max(1, Number(qInput.marks) || target.marksPerCorrect || 4),
        };
        const updated = recomputeTestTotals({
          ...target,
          questions: [...target.questions, newQ],
        });
        db.tests[idx] = updated;
        return { test: updated, question: newQ };
      });

      if (!result) {
        return NextResponse.json({ error: "Test not found" }, { status: 404 });
      }
      await syncTestToSupabase(result.test);
      return NextResponse.json(result);
    }

    // Create new test
    const title = (body.title ?? "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Test title is required" },
        { status: 400 }
      );
    }

    const exam: ExamType = body.exam === "NEET" ? "NEET" : "JEE";
    const marking = MARKING_SCHEME[exam];
    const price = Math.max(0, Number(body.price) || 0);
    const durationMinutes = Math.max(1, Number(body.durationMinutes) || 60);
    const subjects: SubjectName[] =
      Array.isArray(body.subjects) && body.subjects.length > 0
        ? body.subjects
        : exam === "NEET"
          ? ["Physics", "Chemistry", "Biology"]
          : ["Physics", "Chemistry", "Maths"];

    const newTest: MockTest = {
      id: `test-${exam.toLowerCase()}-${Date.now()}`,
      title,
      subtitle: (body.subtitle ?? "").trim() || `${exam} Practice Test`,
      exam,
      paperType: body.paperType === "PYQ" ? "PYQ" : "Mock",
      pyqLevel: body.pyqLevel,
      yearLabel: body.yearLabel?.trim() || undefined,
      isFree: price === 0,
      price,
      isActive: body.isActive !== false,
      difficulty: body.difficulty ?? "NTA Level",
      durationSeconds: durationMinutes * 60,
      totalQuestions: 0,
      totalMarks: 0,
      marksPerCorrect: marking.correct,
      negativeMarks: marking.wrong,
      subjects,
      questions: [],
      createdAt: new Date().toISOString(),
    };

    await mutateDb((db) => {
      db.tests.unshift(newTest);
    });
    await syncTestToSupabase(newTest);
    return NextResponse.json({ test: newTest });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action?: "edit_test" | "edit_question";
      testId?: string;
      questionId?: string;
      title?: string;
      subtitle?: string;
      exam?: ExamType;
      paperType?: "Mock" | "PYQ";
      difficulty?: "Moderate" | "NTA Level" | "NCERT Focused";
      durationMinutes?: number;
      price?: number;
      isActive?: boolean;
      subjects?: SubjectName[];
      question?: Partial<Question>;
    };

    if (!body.testId) {
      return NextResponse.json({ error: "testId required" }, { status: 400 });
    }

    if (body.action === "edit_question" && body.questionId && body.question) {
      const updated = await mutateDb((db) => {
        const idx = db.tests.findIndex((t) => t.id === body.testId);
        if (idx === -1) return null;
        const target = db.tests[idx];
        const nextQuestions = target.questions.map((q) => {
          if (q.id !== body.questionId) return q;
          return {
            ...q,
            subject: body.question?.subject ?? q.subject,
            topic: body.question?.topic?.trim() ?? q.topic,
            text: body.question?.text?.trim() ?? q.text,
            options: body.question?.options ?? q.options,
            correctIndex:
              body.question?.correctIndex !== undefined
                ? body.question.correctIndex
                : q.correctIndex,
            explanation:
              body.question?.explanation?.trim() ?? q.explanation,
            marks:
              body.question?.marks !== undefined
                ? Math.max(1, Number(body.question.marks) || 4)
                : q.marks,
          };
        });
        const nextTest = recomputeTestTotals({
          ...target,
          questions: nextQuestions,
        });
        db.tests[idx] = nextTest;
        return nextTest;
      });

      if (!updated) {
        return NextResponse.json({ error: "Test not found" }, { status: 404 });
      }
      await syncTestToSupabase(updated);
      return NextResponse.json({ test: updated });
    }

    // Edit test or toggle ON/OFF
    const updated = await mutateDb((db) => {
      const idx = db.tests.findIndex((t) => t.id === body.testId);
      if (idx === -1) return null;
      const prev = db.tests[idx];
      const nextPrice =
        body.price !== undefined
          ? Math.max(0, Number(body.price) || 0)
          : prev.price ?? 0;
      const nextDuration =
        body.durationMinutes !== undefined
          ? Math.max(1, Number(body.durationMinutes) || 1) * 60
          : prev.durationSeconds;

      const nextTest = recomputeTestTotals({
        ...prev,
        title: body.title !== undefined ? body.title.trim() || prev.title : prev.title,
        subtitle:
          body.subtitle !== undefined ? body.subtitle.trim() : prev.subtitle,
        exam: body.exam ?? prev.exam,
        paperType: body.paperType ?? prev.paperType,
        difficulty: body.difficulty ?? prev.difficulty,
        durationSeconds: nextDuration,
        price: nextPrice,
        isFree: nextPrice === 0,
        isActive:
          body.isActive !== undefined ? body.isActive : prev.isActive !== false,
        subjects:
          Array.isArray(body.subjects) && body.subjects.length > 0
            ? body.subjects
            : prev.subjects,
      });
      db.tests[idx] = nextTest;
      return nextTest;
    });

    if (!updated) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }
    await syncTestToSupabase(updated);
    return NextResponse.json({ test: updated });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const testId = searchParams.get("testId");
    const questionId = searchParams.get("questionId");
    if (!testId) {
      return NextResponse.json({ error: "testId required" }, { status: 400 });
    }

    if (questionId) {
      const updated = await mutateDb((db) => {
        const idx = db.tests.findIndex((t) => t.id === testId);
        if (idx === -1) return null;
        const target = db.tests[idx];
        const nextTest = recomputeTestTotals({
          ...target,
          questions: target.questions.filter((q) => q.id !== questionId),
        });
        db.tests[idx] = nextTest;
        return nextTest;
      });
      if (!updated) {
        return NextResponse.json({ error: "Test not found" }, { status: 404 });
      }
      await syncTestToSupabase(updated);
      return NextResponse.json({ test: updated });
    }

    await mutateDb((db) => {
      db.tests = db.tests.filter((t) => t.id !== testId);
    });
    return NextResponse.json({ deleted: testId });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
