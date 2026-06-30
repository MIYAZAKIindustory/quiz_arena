import { ParticipantPollFallback } from "@/features/participant/ParticipantPollFallback";
import { ParticipantScreen } from "@/features/participant/ParticipantScreen";
import { ParticipantSync } from "@/features/participant/ParticipantSync";
import {
  shouldParticipantLiveSync,
  shouldParticipantPollFallback,
} from "@/lib/participant-auto-refresh";
import { getParticipantPollState } from "@/lib/participant-poll";
import { getParticipantViewFromPoll } from "@/lib/participant-view";
import {
  FALLBACK_QUIZ_LANGUAGES,
  getQuizLanguages,
} from "@/lib/quiz-languages";
import { sessionLiveKey, getSessionLivePayload } from "@/lib/session-live";
import { repository } from "@/lib/storage/repository";
import { getServerBaseUrl } from "@/lib/server-base-url";
import { translate } from "@/i18n/messages";
import { parseUiLocale } from "@/lib/ui-locale";

interface ParticipantPageShellProps {
  sessionId: string;
  participantId: string;
  ui?: string;
  error?: string;
}

export async function ParticipantPageShell({
  sessionId,
  participantId,
  ui: uiParam,
  error,
}: ParticipantPageShellProps) {
  const ui = parseUiLocale(uiParam);
  const baseUrl = await getServerBaseUrl();
  const poll = getParticipantPollState(sessionId, participantId);
  const view = getParticipantViewFromPoll(poll);

  const isAnswering =
    !!poll &&
    (poll.session.phase === "sample" || poll.session.phase === "question") &&
    !!view &&
    !poll.hasAnsweredCurrent &&
    !poll.session.answerRevealed;

  const needsLiveSync = shouldParticipantLiveSync(poll) && !isAnswering;
  const needsFallback = shouldParticipantPollFallback(poll);

  const live = getSessionLivePayload(sessionId);
  const initialLiveKey = live ? sessionLiveKey(live) : "";

  const sessionState = repository.getSessionState(sessionId);
  const quiz = sessionState
    ? repository.getQuiz(sessionState.quiz.id)
    : undefined;
  const quizLanguages =
    quiz && sessionState
      ? getQuizLanguages(quiz, quiz.languages ?? repository.getLanguages())
      : FALLBACK_QUIZ_LANGUAGES;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--main-bg,#f1f5f9)] text-[var(--main-fg,#0f172a)]">
      {needsLiveSync && (
        <>
          <ParticipantSync
            sessionId={sessionId}
            enabled
            initialKey={initialLiveKey}
          />
          {needsFallback && <ParticipantPollFallback enabled intervalSec={2} />}
        </>
      )}
      {poll ? (
        <ParticipantScreen
          baseUrl={baseUrl}
          sessionId={sessionId}
          participantId={participantId}
          ui={ui}
          error={error}
          poll={poll}
          quizLanguages={quizLanguages}
          initialLiveKey={initialLiveKey}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-red-600">
          <p>{translate(ui, "participant.loadFailed")}</p>
        </div>
      )}
    </div>
  );
}
