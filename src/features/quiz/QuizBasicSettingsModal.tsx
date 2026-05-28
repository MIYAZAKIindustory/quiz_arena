"use client";

import { useMemo, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { LANGUAGE_CATALOG } from "@/config/languageCatalog";
import { MAX_DISPLAY_LANGUAGES, MAX_QUIZ_LANGUAGES } from "@/config/languageConfig";
import type { Language, Quiz } from "@/types";

function makeId() {
  return crypto.randomUUID();
}

interface QuizBasicSettingsModalProps {
  quiz: Quiz;
  open: boolean;
  onClose: () => void;
  onChange: (quiz: Quiz) => void;
  onLanguagesChange: (languages: Language[]) => void;
  onToggleQuizLanguage: (code: string) => void;
  onToggleDisplayLanguage: (code: string) => void;
}

export function QuizBasicSettingsModal({
  quiz,
  open,
  onClose,
  onChange,
  onLanguagesChange,
  onToggleQuizLanguage,
  onToggleDisplayLanguage,
}: QuizBasicSettingsModalProps) {
  const { t } = useLocale();
  const quizLangDefs = quiz.languages ?? [];
  const quizLangs = quiz.quizLanguageCodes ?? [];
  const displayLangs = quiz.displayLanguageCodes ?? [];
  const atLangLimit = quizLangDefs.length >= MAX_QUIZ_LANGUAGES;

  const [pickCode, setPickCode] = useState("");

  const availableToAdd = useMemo(
    () =>
      LANGUAGE_CATALOG.filter(
        (c) => !quizLangDefs.some((l) => l.code === c.code)
      ),
    [quizLangDefs]
  );

  if (!open) return null;

  const addLanguageFromCatalog = () => {
    if (!pickCode || atLangLimit) return;
    const preset = LANGUAGE_CATALOG.find((l) => l.code === pickCode);
    if (!preset) return;
    onLanguagesChange([
      ...quizLangDefs,
      { id: makeId(), code: preset.code, name: preset.name },
    ]);
    setPickCode("");
  };

  const removeLanguage = (code: string) => {
    if (quizLangDefs.length <= 1) return;
    onLanguagesChange(quizLangDefs.filter((l) => l.code !== code));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-settings-title"
      onClick={onClose}
    >
      <div
        className="theme-panel max-h-[92vh] w-full overflow-hidden rounded-t-2xl shadow-2xl sm:max-w-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="theme-modal-header flex items-center justify-between px-5 py-4">
          <h2 id="quiz-settings-title" className="theme-accent-title text-lg font-bold">
            {t("quiz.basicSettings")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="theme-close-btn px-2 py-1 text-2xl leading-none"
            aria-label={t("common.close")}
          >
            ×
          </button>
        </div>

        <div className="max-h-[calc(92vh-8rem)] space-y-5 overflow-y-auto px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="theme-muted text-sm">{t("quiz.quizTitle")}</span>
              <input
                className="theme-input mt-1 w-full rounded-lg px-3 py-2"
                value={quiz.title}
                onChange={(e) => onChange({ ...quiz, title: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="theme-muted text-sm">{t("quiz.adminPin")}</span>
              <input
                className="theme-input mt-1 w-full rounded-lg px-3 py-2"
                value={quiz.adminPin}
                onChange={(e) => onChange({ ...quiz, adminPin: e.target.value })}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="theme-muted text-sm">{t("quiz.prizeCount")}</span>
              <input
                type="number"
                min={1}
                className="theme-input mt-1 w-full rounded-lg px-3 py-2"
                value={quiz.prizeCount}
                onChange={(e) =>
                  onChange({ ...quiz, prizeCount: Number(e.target.value) })
                }
              />
            </label>
          </div>

          <div className="theme-section rounded-xl p-4">
            <p className="theme-section-title text-sm">
              {t("quiz.quizLanguageDefs")}
            </p>
            <p className="theme-muted mt-1 text-xs">{t("quiz.quizLanguageDefsHint")}</p>
            <p className="theme-section-meta mt-2 text-xs font-medium">
              {quizLangDefs.length} / {MAX_QUIZ_LANGUAGES}
            </p>

            <ul className="mt-3 flex flex-wrap gap-2">
              {quizLangDefs.map((lang) => (
                <li
                  key={lang.id}
                  className="theme-lang-chip flex items-center gap-1 rounded-lg py-1 pl-3 pr-1 text-sm"
                >
                  <span className="font-medium">{lang.name}</span>
                  <span className="theme-muted text-xs">({lang.code})</span>
                  <button
                    type="button"
                    disabled={quizLangDefs.length <= 1}
                    onClick={() => removeLanguage(lang.code)}
                    className="theme-danger-text theme-danger-remove ml-1 rounded px-2 py-0.5 text-xs font-bold disabled:opacity-30"
                    aria-label={t("common.delete")}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
              <label className="min-w-0 flex-1">
                <span className="theme-muted text-xs">{t("quiz.addLanguagePick")}</span>
                <select
                  className="theme-input mt-1 w-full rounded-lg px-3 py-2 text-sm"
                  value={pickCode}
                  disabled={atLangLimit || availableToAdd.length === 0}
                  onChange={(e) => setPickCode(e.target.value)}
                >
                  <option value="">
                    {availableToAdd.length === 0
                      ? t("quiz.allLanguagesAdded")
                      : t("quiz.addLanguagePlaceholder")}
                  </option>
                  {availableToAdd.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.code})
                    </option>
                  ))}
                </select>
              </label>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="shrink-0 sm:mb-0.5"
                disabled={atLangLimit || !pickCode}
                onClick={addLanguageFromCatalog}
              >
                {t("languages.add")}
              </Button>
            </div>
          </div>

          <div className="theme-section rounded-xl p-4">
            <p className="theme-section-title text-sm">
              {t("quiz.quizLanguages")}
            </p>
            <p className="theme-muted mt-1 text-xs">{t("quiz.quizLanguagesHint")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {quizLangDefs.map((lang) => {
                const checked = quizLangs.includes(lang.code);
                const disabled =
                  !checked && quizLangs.length >= MAX_QUIZ_LANGUAGES;
                return (
                  <label
                    key={lang.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 theme-lang-chip ${
                      checked ? "theme-lang-chip-active" : ""
                    } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => onToggleQuizLanguage(lang.code)}
                    />
                    <span className="text-sm font-medium">{lang.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="theme-section rounded-xl p-4">
            <p className="theme-section-title text-sm">
              {t("quiz.displayLanguages")}
            </p>
            <p className="theme-muted mt-1 text-xs">{t("quiz.displayLanguagesHint")}</p>
            <p className="theme-section-meta mt-2 text-xs font-medium">
              {displayLangs.length} / {MAX_DISPLAY_LANGUAGES}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {quizLangs.map((code) => {
                const lang = quizLangDefs.find((l) => l.code === code);
                if (!lang) return null;
                const checked = displayLangs.includes(code);
                const disabled =
                  !checked && displayLangs.length >= MAX_DISPLAY_LANGUAGES;
                return (
                  <label
                    key={code}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 theme-lang-chip ${
                      checked ? "theme-lang-chip-active" : ""
                    } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => onToggleDisplayLanguage(code)}
                    />
                    <span className="text-sm font-medium">{lang.name}</span>
                  </label>
                );
              })}
            </div>
            {quizLangs.length === 0 && (
              <p className="theme-muted mt-2 text-xs">
                {t("quiz.selectQuizLanguagesFirst")}
              </p>
            )}
          </div>
        </div>

        <div className="theme-modal-footer px-5 py-4">
          <Button className="w-full" onClick={onClose}>
            {t("common.close")}
          </Button>
        </div>
      </div>
    </div>
  );
}
