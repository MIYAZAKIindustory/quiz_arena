"use client";

import { use } from "react";
import { PageLayout } from "@/components/PageLayout";
import { DisplaySessionContent } from "@/features/display/DisplaySessionContent";
import { useLocale } from "@/components/LocaleProvider";
import { useSessionPoll } from "@/hooks/useSessionPoll";

export default function DisplayPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { t } = useLocale();
  const { state } = useSessionPoll(sessionId, 1000);

  const session = state?.session;
  let screenTitle = t("display.screenTitle");
  if (session?.phase === "finished") {
    screenTitle = t("results.title");
  } else if (session?.phase === "lobby") {
    screenTitle = t("display.lobbyTitle");
  } else if (state?.currentQuestion?.isSample) {
    screenTitle = t("display.sampleSubtitle");
  } else if (session?.phase === "question") {
    screenTitle = state?.session?.answerRevealed
      ? t("display.correctAnswer")
      : `${t("display.screenTitle")} · ${t("display.answeredCount")} ${state?.answeredCount ?? 0}/${state?.participantCount ?? 0}`;
  }

  return (
    <PageLayout
      screenTitle={screenTitle}
      showMenu={false}
      showLocaleSwitch={false}
      compactHeader
      mainClassName="display-page-main flex min-h-0 flex-1 flex-col overflow-hidden p-0"
    >
      <DisplaySessionContent sessionId={sessionId} state={state} large />
    </PageLayout>
  );
}
