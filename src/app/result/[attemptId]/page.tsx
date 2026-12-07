import { ResultViewClient } from "@/components/ResultViewClient";

interface ResultDetailPageProps {
  params: Promise<{ attemptId: string }>;
}

export default async function ResultDetailPage({
  params,
}: ResultDetailPageProps) {
  const { attemptId } = await params;
  return <ResultViewClient attemptId={attemptId} />;
}
