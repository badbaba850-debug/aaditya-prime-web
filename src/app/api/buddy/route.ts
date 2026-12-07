import { NextResponse } from "next/server";

export interface BuddyStructuredAnswer {
  topic: string;
  formula: string;
  step1: string;
  step2: string;
  step3: string;
  finalAnswer: string;
}

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

export async function POST(request: Request) {
  try {
    const activeKey = process.env.GEMINI_API_KEY?.trim();
    if (!activeKey) {
      return NextResponse.json(
        { error: "Internet Slow hai, Dobara Try karo" },
        { status: 500 }
      );
    }

    const body = (await request.json()) as {
      question?: string;
      mode?: "doubt" | "formula" | "notes" | "photo";
      imageBase64?: string;
      imageMimeType?: string;
    };

    const question = (body.question ?? "").trim();
    if (!question && !body.imageBase64) {
      return NextResponse.json(
        { error: "Empty question" },
        { status: 400 }
      );
    }

    const modeInstruction =
      body.mode === "formula"
        ? "Focus heavily on explaining the core formulas, symbols, units, and when to apply each formula in Hinglish."
        : body.mode === "notes"
          ? "Give concise JEE/NEET revision notes style explanation with high-yield memory points and common trap."
          : body.mode === "photo"
            ? "Carefully read the question shown in the uploaded image and solve it completely."
            : "Solve the student's JEE/NEET doubt clearly in simple Hinglish + English.";

    const systemPrompt = `You are Buddy, the friendly JEE Main + Advanced & NEET study assistant on Aaditya Prime.
${modeInstruction}
Respond ONLY with valid JSON matching this exact schema:
{
  "topic": "Short Chapter & Topic name",
  "formula": "Key formula(s) or core principle used",
  "step1": "Step 1 clear explanation",
  "step2": "Step 2 calculation or concept application",
  "step3": "Step 3 verification or exam trap check",
  "finalAnswer": "Crisp final answer"
}`;

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [
      {
        text: `${systemPrompt}\n\nStudent Question: ${
          question || "Solve the question in this image."
        }`,
      },
    ];

    if (body.imageBase64 && body.imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: body.imageMimeType,
          data: body.imageBase64,
        },
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const geminiRes = await fetch(
      `${GEMINI_ENDPOINT}?key=${encodeURIComponent(activeKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        }),
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);

    if (!geminiRes.ok) {
      return NextResponse.json(
        { error: "Internet Slow hai, Dobara Try karo" },
        { status: 502 }
      );
    }

    const data = await geminiRes.json();
    const rawText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!rawText) {
      return NextResponse.json(
        { error: "Internet Slow hai, Dobara Try karo" },
        { status: 502 }
      );
    }

    let parsed: BuddyStructuredAnswer;
    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      const obj = JSON.parse(cleaned) as Partial<BuddyStructuredAnswer>;
      parsed = {
        topic: obj.topic || "JEE / NEET Concept",
        formula: obj.formula || "Core Concept / Direct Relation",
        step1: obj.step1 || rawText,
        step2: obj.step2 || "Apply the given values carefully with units.",
        step3: obj.step3 || "Double-check sign conventions and options.",
        finalAnswer: obj.finalAnswer || "Verified above.",
      };
    } catch {
      parsed = {
        topic: "JEE / NEET Concept",
        formula: "Refer to Step 1",
        step1: rawText,
        step2: "Substitute values with consistent SI units.",
        step3: "Verify the final result.",
        finalAnswer: "See explanation steps above.",
      };
    }

    return NextResponse.json({ answer: parsed });
  } catch {
    return NextResponse.json(
      { error: "Internet Slow hai, Dobara Try karo" },
      { status: 500 }
    );
  }
}
