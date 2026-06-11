"use client";

import { use } from "react";
import { PageLayout } from "@/components/PageLayout";
import { DisplayQrPanel } from "@/components/DisplayQrPanel";
import { useLocale } from "@/components/LocaleProvider";
import { useSessionPoll } from "@/hooks/useSessionPoll";

export default function DisplayQrPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { t } = useLocale();
  const { state } = useSessionPoll(sessionId, 1500);

  return (
    <PageLayout
      screenTitle={t("display.lobbyTitle")}
      showMenu={false}
      showLocaleSwitch={false}
      compactHeader
      mainClassName="display-page-main flex min-h-0 flex-1 flex-col overflow-hidden p-0"
    >
      <div className="flex h-full min-h-0 flex-1 flex-col">
        <DisplayQrPanel
          sessionId={sessionId}
          participantCount={state?.participantCount ?? 0}
          participants={state?.participants ?? []}
          quizLanguages={state?.availableLanguages ?? []}
          large
        />
      </div>
    </PageLayout>
  );
}
