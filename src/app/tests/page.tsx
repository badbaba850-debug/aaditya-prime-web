import { Suspense } from "react";
import { TestListClient } from "@/components/TestListClient";

export default function TestsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm font-semibold text-[#111111]">
          Loading Free Mock Tests...
        </div>
      }
    >
      <TestListClient />
    </Suspense>
  );
}
