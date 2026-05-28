import { translate } from "@/i18n/messages";
import { uiLocaleFullLabels, type UiLocale } from "@/lib/ui-locale";
import type { Language } from "@/types";

const UI_OPTIONS: UiLocale[] = ["ja", "en", "zh"];

interface ParticipantLanguageBarProps {
  participantBase: string;
  ui: UiLocale;
  currentQuizLang: string;
  quizLanguages: Language[];
  sticky?: boolean;
}

export function ParticipantLanguageBar({
  participantBase,
  ui,
  currentQuizLang,
  quizLanguages,
  sticky = true,
}: ParticipantLanguageBarProps) {
  const t = (key: string) => translate(ui, key);

  return (
    <div
      className={`shrink-0 space-y-2 border-b border-slate-200 bg-white px-4 py-3 ${
        sticky ? "sticky top-0 z-40 shadow-sm" : ""
      }`}
    >
      <div>
        <p className="mb-1.5 text-center text-xs font-medium text-slate-600">
          {t("join.quizLanguage")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {quizLanguages.map((lang) => (
            <a
              key={lang.code}
              href={`${participantBase}?ui=${ui}&lang=${encodeURIComponent(lang.code)}`}
              className={`min-h-9 rounded-lg px-3 py-1.5 text-center text-sm font-bold no-underline ${
                currentQuizLang === lang.code
                  ? "bg-emerald-500 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {lang.name}
            </a>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-center text-xs font-medium text-slate-600">
          {t("common.uiLanguage")}
        </p>
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
          {UI_OPTIONS.map((code) => (
            <a
              key={code}
              href={`${participantBase}?ui=${code}`}
              className={`min-h-9 min-w-[3.25rem] rounded-lg px-2.5 py-1.5 text-center text-sm font-bold no-underline ${
                ui === code ? "bg-amber-500 text-slate-900" : "text-slate-600"
              }`}
            >
              {uiLocaleFullLabels[code]}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
