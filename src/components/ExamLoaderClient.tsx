"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CbtExamClient } from "@/components/CbtExamClient";
import { fetchLiveTestById } from "@/lib/adminStore";
import type { MockTest } from "@/types/test";

interface ExamLoaderClientProps {
  testId: string;
  initialTest?: MockTest;
}

export function ExamLoaderClient({
  testId,
  initialTest,
}: ExamLoaderClientProps) {
  const [resolvedTest, setResolvedTest] = useState<MockTest | undefined>(
    initialTest
  );
  const [checked, setChecked] = useState(Boolean(initialTest));

  useEffect(() => {
    let active = true;
    void fetchLiveTestById(testId).then((test) => {
      if (!active) return;
      setResolvedTest(test ?? initialTest);
      setChecked(true);
    });
    return () => {
      active = false;
    };
  }, [testId, initialTest]);

  if (!checked) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center text-sm font-bold text-[#111111]">
        Loading CBT Exam...
      </div>
    );
  }

  if (!resolvedTest) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <div className="rounded-2xl border border-[#111111] bg-white p-8 text-center shadow-md shadow-black/5">
          <h1 className="text-2xl font-black text-[#D92D20]">
            Test Not Found
          </h1>
          <p className="mt-2 text-sm text-[#111111]">
            Abhi koi Test Live nahi hai ya ye test OFF kiya gaya hai.
          </p>
          <Link
            href="/tests"
            className="mt-6 inline-block rounded-xl bg-[#D92D20] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#B91C1C]"
          >
            View All Tests
          </Link>
        </div>
      </div>
    );
  }

  if (resolvedTest.questions.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <div className="rounded-2xl border border-[#111111] bg-white p-8 text-center shadow-md shadow-black/5">
          <h1 className="text-2xl font-black text-[#D92D20]">
            {resolvedTest.title}
          </h1>
          <p className="mt-2 text-sm text-[#111111]">
            Is test mein abhi koi question add nahi hua hai. Admin Panel se
            questions add karein.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/tests"
              className="rounded-xl border border-[#111111] bg-white px-5 py-3 text-sm font-extrabold text-[#111111] hover:bg-[#FAF7F2]"
            >
              All Tests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <CbtExamClient test={resolvedTest} />;
}
