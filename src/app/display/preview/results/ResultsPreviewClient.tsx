"use client";

import { PageLayout } from "@/components/PageLayout";
import { useLocale } from "@/components/LocaleProvider";
import { ResultsCeremony } from "@/features/results/ResultsCeremony";
import { buildSampleRankings } from "@/lib/sample-rankings";
import { appConfig } from "@/config/appConfig";

const SAMPLE_RANKINGS = buildSampleRankings(30);

interface ResultsPreviewClientProps {
  prizeParam: number;
}

export function ResultsPreviewClient({ prizeParam }: ResultsPreviewClientProps) {
  const { t } = useLocale();
  const prizeCount =
    Number.isFinite(prizeParam) && prizeParam > 0
      ? Math.floor(prizeParam)
      : appConfig.defaultPrizeCount;

  return (
    <PageLayout
      screenTitle={t("host.resultsPreviewTitle")}
      showMenu={false}
      showLocaleSwitch={false}
      compactHeader
      mainClassName="display-page-main flex min-h-0 flex-1 flex-col overflow-hidden p-0"
    >
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
        <p className="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-900">
          {t("host.resultsPreviewHint")} · {t("quiz.prizeCount")}: {prizeCount} ·
          n=30
        </p>
        <ResultsCeremony
          rankings={SAMPLE_RANKINGS}
          prizeCount={prizeCount}
          monitor
        />
      </div>
    </PageLayout>
  );
}
