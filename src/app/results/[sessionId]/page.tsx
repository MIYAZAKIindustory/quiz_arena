"use client";

import { use } from "react";
import { PageLayout } from "@/components/PageLayout";
import { useLocale } from "@/components/LocaleProvider";
import { ResultsCeremony } from "@/features/results/ResultsCeremony";
import { useSessionPoll } from "@/hooks/useSessionPoll";

export default function ResultsPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { t } = useLocale();
  const { state } = useSessionPoll(sessionId, 3000);

  const rankings = state?.rankings ?? [];
  const prizeCount = state?.quiz.prizeCount ?? 20;

  return (
    <PageLayout screenTitle={t("results.title")}>
      {state?.session.phase !== "finished" ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <p className="text-xl font-medium text-amber-700">{t("results.waitFinish")}</p>
        </div>
      ) : rankings.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <p className="theme-muted text-xl">{t("results.noParticipants")}</p>
        </div>
      ) : (
        <ResultsCeremony rankings={rankings} prizeCount={prizeCount} />
      )}
    </PageLayout>
  );
}
