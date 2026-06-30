import { ParticipantAnswerForm } from "@/features/participant/ParticipantAnswerForm";
import { AnswerRevealBoard } from "@/components/AnswerRevealBoard";
import { ParticipantLanguageBar } from "@/components/ParticipantLanguageBar";
import { appConfig } from "@/config/appConfig";
import { translate } from "@/i18n/messages";
import { getParticipantViewFromPoll } from "@/lib/participant-view";
import type { ParticipantPollState } from "@/types/participant-poll";
import type { Language } from "@/types";
import type { UiLocale } from "@/lib/ui-locale";

interface ParticipantScreenProps {
  baseUrl: string;
  sessionId: string;
  participantId: string;
  ui: UiLocale;
  error?: string;
  poll: ParticipantPollState;
  quizLanguages: Language[];
  initialLiveKey?: string;
}

export function ParticipantScreen({
  baseUrl,
  sessionId,
  participantId,
  ui,
  error,
  poll,
  quizLanguages,
  initialLiveKey = "",
}: ParticipantScreenProps) {
  const t = (key: string) => translate(ui, key);
  const session = poll.session;
  const view = getParticipantViewFromPoll(poll);
  const answerRevealed = !!session.answerRevealed;
  const answered = poll.hasAnsweredCurrent;
  const currentQuizLang = poll.participant.languageCode;

  let screenTitle = t("participant.waiting");
  if (session.phase === "finished") screenTitle = t("participant.finished");
  else if (answerRevealed) screenTitle = t("participant.correctAnswer");
  else if (view?.isSample) screenTitle = t("participant.sampleTitle");
  else if (view) screenTitle = t("participant.questionTitle");

  const isAnswering =
    (session.phase === "sample" || session.phase === "question") &&
    !!view &&
    !answered &&
    !answerRevealed;

  const questionShownAtMs = session.questionStartedAt
    ? new Date(session.questionStartedAt).getTime()
    : Date.now();

  const participantBase = `${baseUrl}/participant/${sessionId}/${participantId}`;

  return (
    <>
      <header className="app-header relative z-50 flex min-h-[4.25rem] shrink-0 items-center justify-center overflow-visible px-12 py-2 md:min-h-[5rem] md:px-16">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <div className="app-logo shrink-0">
            <img
              src={appConfig.logoPath}
              alt={`${appConfig.appName} Logo`}
              className="h-8 w-auto max-w-[100px] object-contain"
            />
          </div>
        </div>
        <div className="flex flex-col items-center text-center">
          <h1 className="header-title text-xl font-bold tracking-wide md:text-3xl">
            {appConfig.appName}
          </h1>
          <p className="header-subtitle mt-0.5 text-xs font-medium">
            {screenTitle}
          </p>
        </div>
        {poll.participant.name && (
          <p className="absolute right-3 top-1/2 hidden max-w-[5rem] -translate-y-1/2 truncate text-xs text-slate-500 sm:block">
            {poll.participant.name}
          </p>
        )}
      </header>

      <ParticipantLanguageBar
        participantBase={participantBase}
        ui={ui}
        currentQuizLang={currentQuizLang}
        quizLanguages={quizLanguages}
      />

      {error && (
        <p className="shrink-0 bg-red-50 px-4 py-2 text-center text-sm text-red-700">
          {error}
        </p>
      )}

      {!isAnswering && (
        <div className="theme-main min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
          {session.phase === "lobby" && (
            <div className="flex flex-col items-center justify-center gap-4 py-8 text-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
              <p className="text-xl font-bold text-amber-600">
                {t("participant.waitStart")}
              </p>
              <p className="max-w-sm text-sm leading-relaxed text-slate-600">
                {t("participant.languageSwitchHint")}
              </p>
              {poll.participant.affiliation && (
                <p className="text-sm text-slate-600">
                  {poll.participant.affiliation}
                </p>
              )}
            </div>
          )}

          {session.phase === "finished" && (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <p className="text-xl font-medium text-amber-700">
                {t("participant.thanks")}
                <br />
                {t("participant.seeResults")}
              </p>
            </div>
          )}

          {(session.phase === "sample" || session.phase === "question") &&
            !view && (
              <div className="flex flex-col items-center justify-center gap-4 py-12">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
                <p className="text-slate-600">{t("common.loading")}</p>
              </div>
            )}

          {(session.phase === "sample" || session.phase === "question") &&
            view &&
            answerRevealed && (
              <AnswerRevealBoard
                question={poll.currentQuestion!}
                languageCodes={[currentQuizLang]}
                correctAnswer={poll.currentQuestion!.correctAnswer}
                participantAnswer={poll.currentAnswerSelected}
                correctLabel={t("participant.correctAnswer")}
                yourAnswerLabel={t("participant.yourAnswer")}
              />
            )}

          {(session.phase === "sample" || session.phase === "question") &&
            view &&
            answered &&
            !answerRevealed && (
              <div className="space-y-4 pb-4">
                {view.isSample && (
                  <p className="rounded-lg bg-amber-100 px-3 py-2 text-center text-sm font-medium text-amber-900">
                    {t("participant.sampleNote")}
                  </p>
                )}
                <p className="text-lg font-bold leading-relaxed text-slate-900">
                  {view.text}
                </p>
                <div className="rounded-xl border border-emerald-400 bg-white p-4 text-center shadow-sm">
                  <p className="font-bold text-emerald-600">
                    {t("participant.submitted")}
                  </p>
                  {!view.isSample && (
                    <p className="mt-2 text-sm text-slate-600">
                      {t("participant.waitNext")}
                    </p>
                  )}
                  {view.isSample && view.explanation && (
                    <p className="mt-2 text-sm text-amber-800">
                      {view.explanation}
                    </p>
                  )}
                </div>
              </div>
            )}
        </div>
      )}

      {isAnswering && view && (
        <ParticipantAnswerForm
          baseUrl={baseUrl}
          sessionId={sessionId}
          participantId={participantId}
          ui={ui}
          view={view}
          questionShownAtMs={questionShownAtMs}
          initialLiveKey={initialLiveKey}
        />
      )}
    </>
  );
}
