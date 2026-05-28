import Link from "next/link";
import { joinParticipantAction } from "@/app/join/[sessionId]/actions";
import { translate } from "@/i18n/messages";
import {
  FALLBACK_QUIZ_LANGUAGES,
  getQuizLanguages,
} from "@/lib/quiz-languages";
import { repository } from "@/lib/storage/repository";
import type { UiLocale } from "@/lib/ui-locale";
import { uiLocaleFullLabels } from "@/lib/ui-locale";

const UI_OPTIONS: UiLocale[] = ["ja", "en", "zh"];

interface JoinFormProps {
  sessionId: string;
  ui: UiLocale;
  error?: string;
  preservedName?: string;
  preservedAffiliation?: string;
}

export function JoinForm({
  sessionId,
  ui,
  error,
  preservedName = "",
  preservedAffiliation = "",
}: JoinFormProps) {
  const t = (key: string) => translate(ui, key);
  const state = repository.getSessionState(sessionId);
  const sessionMissing = !state;

  const quiz = state ? repository.getQuiz(state.quiz.id) : undefined;
  const languages =
    quiz && state
      ? getQuizLanguages(quiz, quiz.languages ?? repository.getLanguages())
      : FALLBACK_QUIZ_LANGUAGES;

  const joinPath = `/join/${sessionId}`;
  const joinAction = joinParticipantAction.bind(null, sessionId);

  return (
    <div className="flex flex-1 items-center justify-center p-4 pb-8">
      <form
        action={joinAction}
        className="theme-panel w-full max-w-md space-y-4 rounded-xl p-5 shadow-sm"
      >
        <input type="hidden" name="ui" value={ui} />

        <div>
          <p className="theme-muted mb-2 text-center text-sm font-medium">
            {t("common.uiLanguage")}
          </p>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
            {UI_OPTIONS.map((code) => (
              <Link
                key={code}
                href={`${joinPath}?ui=${code}`}
                className={`min-h-12 min-w-[4.5rem] rounded-lg px-4 py-3 text-center text-base font-bold transition ${
                  ui === code
                    ? "bg-amber-500 text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                {uiLocaleFullLabels[code]}
              </Link>
            ))}
          </div>
        </div>

        {sessionMissing && (
          <div className="rounded-lg bg-amber-50 px-4 py-3 text-center text-sm text-amber-900">
            <p className="font-medium">{t("join.sessionNotFound")}</p>
            <p className="mt-1 text-xs">{t("join.sessionNotFoundHint")}</p>
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-center text-sm text-red-700">
            {error}
          </p>
        )}

        <label className="block">
          <span className="theme-muted text-sm">{t("join.name")} *</span>
          <input
            name="name"
            required
            autoComplete="name"
            defaultValue={preservedName}
            className="theme-input mt-1 w-full rounded-lg px-4 py-3"
            placeholder={t("join.namePlaceholder")}
          />
        </label>

        <label className="block">
          <span className="theme-muted text-sm">{t("join.affiliation")}</span>
          <input
            name="affiliation"
            autoComplete="organization"
            defaultValue={preservedAffiliation}
            className="theme-input mt-1 w-full rounded-lg px-4 py-3"
            placeholder={t("join.affiliationPlaceholder")}
          />
        </label>

        <label className="block">
          <span className="theme-muted text-sm">{t("join.quizLanguage")} *</span>
          <select
            name="languageCode"
            required
            defaultValue={languages[0]?.code ?? "ja"}
            className="theme-input mt-1 w-full rounded-lg px-4 py-3"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
          <p className="theme-muted mt-1 text-xs">{t("join.quizLanguageHint")}</p>
        </label>

        <button
          type="submit"
          disabled={sessionMissing}
          className="w-full min-h-[52px] rounded-lg bg-amber-500 px-6 py-3 text-lg font-bold text-slate-950 shadow-lg shadow-amber-500/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("join.join")}
        </button>
      </form>
    </div>
  );
}
