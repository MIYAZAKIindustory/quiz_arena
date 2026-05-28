import { ParticipantLanguageBar } from "@/components/ParticipantLanguageBar";
import { appConfig } from "@/config/appConfig";
import { translate } from "@/i18n/messages";
import { getParticipantViewFromPoll } from "@/lib/participant-view";
import type { ParticipantPollState } from "@/types/participant-poll";
import type { ChoiceLabel } from "@/types";
import type { Language } from "@/types";
import type { UiLocale } from "@/lib/ui-locale";
const CHOICE_LABELS: ChoiceLabel[] = ["A", "B", "C", "D"];

interface ParticipantScreenProps {
  baseUrl: string;
  sessionId: string;
  participantId: string;
  ui: UiLocale;
  error?: string;
  poll: ParticipantPollState;
  quizLanguages: Language[];
}

export function ParticipantScreen({
  baseUrl,
  sessionId,
  participantId,
  ui,
  error,
  poll,
  quizLanguages,
}: ParticipantScreenProps) {
  const t = (key: string) => translate(ui, key);
  const session = poll.session;
  const view = getParticipantViewFromPoll(poll);
  const answered = poll.hasAnsweredCurrent;
  const currentQuizLang = poll.participant.languageCode;

  let screenTitle = t("participant.waiting");
  if (session.phase === "finished") screenTitle = t("participant.finished");
  else if (view?.isSample) screenTitle = t("participant.sampleTitle");
  else if (view) screenTitle = t("participant.questionTitle");

  const isAnswering =
    (session.phase === "sample" || session.phase === "question") &&
    !!view &&
    !answered;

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
            answered && (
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
        <form
          method="post"
          action={`${baseUrl}/api/session/${sessionId}/answer-redirect`}
          className="flex min-h-0 flex-1 flex-col"
        >
          <input type="hidden" name="ui" value={ui} />
          <input type="hidden" name="participantId" value={participantId} />
          <input type="hidden" name="questionId" value={view.id} />
          <input
            type="hidden"
            name="questionShownAtMs"
            value={String(questionShownAtMs)}
          />

          <div className="shrink-0 space-y-2 border-b border-slate-100 bg-white px-4 py-2">
            {view.isSample && (
              <p className="rounded-lg bg-amber-100 px-3 py-1.5 text-center text-xs font-medium text-amber-900">
                {t("participant.sampleNote")}
              </p>
            )}
            {view.timeLimitSeconds > 0 && (
              <p className="text-center text-sm font-medium text-slate-600">
                {view.timeLimitSeconds}
                {t("common.seconds")}
              </p>
            )}
          </div>

          <div className="theme-main min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
            <div className="space-y-4 pb-4">
              <p className="text-lg font-bold leading-relaxed text-slate-900">
                {view.text}
              </p>

              <div className="space-y-2">
                {CHOICE_LABELS.map((label, index) => {
                  const text = view[`choice${label}` as keyof typeof view] as string;
                  return (
                    <label
                      key={label}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-slate-200 bg-white p-4 shadow-sm has-[:checked]:border-amber-500"
                    >
                      <input
                        type="radio"
                        name="selected"
                        value={label}
                        required={index === 0}
                        className="mt-1 h-5 w-5 shrink-0 accent-amber-500"
                      />
                      <span className="flex gap-2 text-base leading-snug text-slate-900">
                        <span className="font-bold text-amber-600">
                          {label}.
                        </span>
                        <span>{text}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button
              type="submit"
              className="w-full min-h-[52px] rounded-lg bg-amber-500 px-6 py-3 text-lg font-bold text-slate-950 shadow-lg"
            >
              {t("common.confirm")}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
