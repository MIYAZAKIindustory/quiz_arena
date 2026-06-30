import { Suspense } from "react";
import { ResultsPreviewClient } from "./ResultsPreviewClient";

export default async function ResultsPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ prize?: string }>;
}) {
  const sp = await searchParams;
  const prizeParam = Number(sp.prize);

  return (
    <Suspense>
      <ResultsPreviewClient prizeParam={prizeParam} />
    </Suspense>
  );
}
