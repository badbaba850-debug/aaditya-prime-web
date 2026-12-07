import { ExamLoaderClient } from "@/components/ExamLoaderClient";
import { readDb } from "@/lib/serverDb";

export const dynamic = "force-dynamic";

interface ExamPageProps {
  params: Promise<{ testId: string }>;
}

export default async function ExamPage({ params }: ExamPageProps) {
  const { testId } = await params;
  const db = await readDb();
  const initialTest = db.tests.find(
    (t) => t.id === testId && t.isActive !== false
  );

  return <ExamLoaderClient testId={testId} initialTest={initialTest} />;
}
