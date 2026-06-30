"use client";

import { AnswerRevealBoard } from "@/components/AnswerRevealBoard";
import { DisplayQrPanel } from "@/components/DisplayQrPanel";
import { DisplayQuestionBoard } from "@/components/DisplayQuestionBoard";
import { ResultsCeremony } from "@/features/results/ResultsCeremony";
import { useLocale } from "@/components/LocaleProvider";
import type { SessionStateResponse } from "@/lib/api-client";

interface DisplaySessionContentProps {
  sessionId: string;
  state: SessionStateResponse | null;
  large?: boolean;
  compact?: boolean;
}

export function DisplaySessionContent({
  sessionId,
  state,
  large = false,
  compact = false,
}: DisplaySessionContentProps) {
  const { t } = useLocale();
  const session = state?.session;
  const question = state?.currentQuestion;
  const displayLangs = state?.quiz.displayLanguageCodes ?? ["ja"];
  const answerRevealed = !!session?.answerRevealed;
  const active =
    (session?.phase === "sample" || session?.phase === "question") &&
    !answerRevealed;

  if (!state || !session) {
    return (
      <p className="flex flex-1 items-center justify-center text-slate-500">
        {t("common.loading")}
      </p>
    );
  }

  if (session.phase === "lobby") {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col">
        <DisplayQrPanel
          sessionId={sessionId}
          participantCount={state.participantCount}
          participants={state.participants}
          quizLanguages={state.availableLanguages}
          large={large && !compact}
          compact={compact}
        />
      </div>
    );
  }

  if (session.phase === "finished") {
    const rankings = state.rankings ?? [];
    if (rankings.length === 0) {
      return (
        <div className="flex flex-1 items-center justify-center p-6">
          <p className={`text-center text-slate-600 ${large ? "text-2xl" : "text-lg"}`}>
            {t("results.noParticipants")}
          </p>
        </div>
      );
    }
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
        <ResultsCeremony
          rankings={rankings}
          prizeCount={state.quiz.prizeCount}
          monitor
        />
      </div>
    );
  }

  if (!question || (!active && !answerRevealed)) return null;

  if (answerRevealed) {
    return (
      <AnswerRevealBoard
        question={question}
        languageCodes={displayLangs}
        correctAnswer={question.correctAnswer}
        correctLabel={t("display.correctAnswer")}
        large={large}
        compact={compact}
      />
    );
  }

  return (
    <DisplayQuestionBoard
      question={question}
      displayLangs={displayLangs}
      questionStartedAt={session.questionStartedAt}
      answeredCount={state.answeredCount}
      participantCount={state.participantCount}
      active={active}
      large={large}
      compact={compact}
      showSampleBadge={question.isSample}
      sampleBadge={t("display.sampleSubtitle")}
    />
  );
}
