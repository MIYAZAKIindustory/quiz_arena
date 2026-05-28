"use client";

import { useLocale } from "@/components/LocaleProvider";
import type { UiLocale } from "@/lib/ui-locale";
import { uiLocaleFullLabels, uiLocaleLabels } from "@/lib/ui-locale";

const locales: UiLocale[] = ["ja", "en", "zh"];

interface UiLanguageSwitchProps {
  className?: string;
  /** 参加画面などタップしやすい大きめ表示 */
  size?: "sm" | "lg";
}

export function UiLanguageSwitch({
  className = "",
  size = "sm",
}: UiLanguageSwitchProps) {
  const { locale, setLocale, t } = useLocale();

  const pick = (code: UiLocale) => {
    setLocale(code);
  };

  const isLarge = size === "lg";

  return (
    <div className={className}>
      {isLarge && (
        <p className="theme-muted mb-2 text-center text-sm font-medium">
          {t("common.uiLanguage")}
        </p>
      )}
      <div
        className={`flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 ${
          isLarge ? "p-1.5" : ""
        }`}
        role="group"
        aria-label={t("common.uiLanguage")}
      >
        {locales.map((code) => (
          <button
            key={code}
            type="button"
            onPointerUp={(e) => {
              e.preventDefault();
              pick(code);
            }}
            onClick={() => pick(code)}
            className={`touch-manipulation select-none rounded-lg font-bold transition ${
              isLarge
                ? "min-h-12 min-w-[4.5rem] px-4 py-3 text-base"
                : "min-h-10 min-w-[2.75rem] px-3 py-2 text-sm"
            } ${
              locale === code
                ? "bg-amber-500 text-slate-900 shadow-sm"
                : "text-slate-600 active:bg-white"
            }`}
            aria-pressed={locale === code}
            title={uiLocaleFullLabels[code]}
          >
            {isLarge ? uiLocaleFullLabels[code] : uiLocaleLabels[code]}
          </button>
        ))}
      </div>
    </div>
  );
}
