"use client";

import type { ReactNode } from "react";
import { translate } from "@/i18n/messages";
import { uiLocaleFullLabels, type UiLocale } from "@/lib/ui-locale";
import type { Language } from "@/types";

const UI_OPTIONS: UiLocale[] = ["ja", "en", "zh"];

/** メインモニター：英→中→日 */
export const DISPLAY_GUIDE_LOCALES: UiLocale[] = ["en", "zh", "ja"];

interface JoinLanguageGuideProps {
  quizLanguages: Language[];
  guideLocale: UiLocale;
  variant?: "default" | "panel";
}

function LanguageGuidePanelHeading() {
  return (
    <header className="shrink-0 border-b border-slate-200 bg-white/90 px-2 py-2">
      <div className="flex flex-col gap-0.5">
        {DISPLAY_GUIDE_LOCALES.map((loc) => (
          <p
            key={loc}
            className="text-center text-[clamp(1rem,1.85vh,1.375rem)] font-black leading-tight text-slate-800"
          >
            {translate(loc, "display.languageGuideAboutSelection")}
          </p>
        ))}
      </div>
    </header>
  );
}

function LanguageSection({
  tone,
  badge,
  title,
  whatIs,
  children,
}: {
  tone: "amber" | "emerald";
  badge: string;
  title: string;
  whatIs: string;
  children: ReactNode;
}) {
  const border =
    tone === "amber" ? "border-amber-300 bg-amber-50" : "border-emerald-400 bg-emerald-50";
  const badgeCls =
    tone === "amber"
      ? "bg-amber-500 text-slate-900"
      : "bg-emerald-600 text-white";
  const titleCls = tone === "amber" ? "text-amber-950" : "text-emerald-950";
  const whatCls = tone === "amber" ? "text-amber-900" : "text-emerald-900";

  return (
    <section
      className={`flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border-2 p-2.5 ${border}`}
    >
      <p
        className={`mb-1 flex shrink-0 flex-wrap items-center gap-1.5 text-[clamp(0.8125rem,1.35vh,1.125rem)] font-bold leading-tight ${titleCls}`}
      >
        <span
          className={`shrink-0 rounded-md px-2 py-0.5 text-[clamp(0.75rem,1.15vh,0.9375rem)] font-black ${badgeCls}`}
        >
          {badge}
        </span>
        <span className="min-w-0 flex-1 break-words">{title}</span>
      </p>
      <p
        className={`mb-1.5 shrink-0 break-words text-[clamp(0.75rem,1.2vh,1rem)] font-semibold leading-snug ${whatCls}`}
      >
        {whatIs}
      </p>
      <div className="flex min-h-0 flex-1 flex-col justify-evenly gap-1 overflow-hidden">
        {children}
      </div>
    </section>
  );
}

function JoinLanguageGuideBlock({
  quizLanguages,
  guideLocale,
  variant = "default",
}: JoinLanguageGuideProps) {
  const t = (key: string) => translate(guideLocale, key);
  const isPanel = variant === "panel";

  if (isPanel) {
    return (
      <article className="h-full min-h-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1.5 shadow-sm">
        <div className="grid h-full min-h-0 grid-cols-2 gap-1.5">
          <LanguageSection
            tone="amber"
            badge={t("display.languageGuideUiBadge")}
            title={t("common.uiLanguage")}
            whatIs={t("display.languageGuideUiWhat")}
          >
            <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
              {UI_OPTIONS.map((code) => (
                <span
                  key={code}
                  className="rounded-lg bg-amber-500 px-3 py-1 text-[clamp(0.75rem,1.25vh,1rem)] font-bold leading-tight text-slate-900"
                >
                  {uiLocaleFullLabels[code]}
                </span>
              ))}
            </div>
            <p className="flex flex-1 items-center justify-center break-words text-center text-[clamp(0.6875rem,1.1vh,0.9375rem)] leading-snug text-amber-900">
              {t("display.languageGuideUiHint")}
            </p>
            <p className="flex flex-1 items-center justify-center break-words text-center text-[clamp(0.6875rem,1.1vh,0.9375rem)] font-medium leading-snug text-amber-800">
              {t("display.languageGuideUiOptions")}
            </p>
          </LanguageSection>

          <LanguageSection
            tone="emerald"
            badge={t("display.languageGuideQuizBadge")}
            title={t("join.quizLanguage")}
            whatIs={t("display.languageGuideQuizWhat")}
          >
            {quizLanguages.length > 0 ? (
              <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
                {quizLanguages.map((lang) => (
                  <span
                    key={lang.code}
                    className="max-w-full break-words rounded-lg border-2 border-emerald-300 bg-white px-3 py-1 text-center text-[clamp(0.75rem,1.25vh,1rem)] font-bold leading-tight text-emerald-900"
                  >
                    {lang.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="flex flex-1 items-center justify-center text-[clamp(0.75rem,1.25vh,1rem)] text-emerald-800">
                —
              </p>
            )}
            <p className="flex flex-1 items-center justify-center break-words text-center text-[clamp(0.6875rem,1.1vh,0.9375rem)] leading-snug text-emerald-900">
              {t("display.languageGuideQuizHint")}
            </p>
          </LanguageSection>
        </div>
      </article>
    );
  }

  return (
    <div className="w-full max-w-sm text-xs">
      <p className="mb-2 text-center text-sm font-bold text-slate-800">
        {t("display.languageGuideTitle")}
      </p>
      <div className="space-y-2">
        <div className="rounded-lg border-2 border-amber-400 bg-amber-50/80 p-2">
          <p className="mb-2 font-bold text-amber-950">{t("common.uiLanguage")}</p>
          <p className="text-center text-xs text-amber-900">
            {t("display.languageGuideUiWhat")}
          </p>
        </div>
        <div className="rounded-lg border-2 border-emerald-500 bg-emerald-50/80 p-2">
          <p className="mb-2 font-bold text-emerald-950">{t("join.quizLanguage")}</p>
          <p className="text-center text-xs text-emerald-900">
            {t("display.languageGuideQuizWhat")}
          </p>
        </div>
      </div>
    </div>
  );
}

export function JoinLanguageGuide(props: JoinLanguageGuideProps) {
  return <JoinLanguageGuideBlock {...props} />;
}

interface JoinLanguageGuideStackProps {
  quizLanguages: Language[];
  variant?: "panel";
}

function LanguageGuideFootnotes() {
  return (
    <div className="shrink-0 rounded-lg border border-slate-200 bg-slate-100 px-2 py-1.5">
      <div className="flex flex-col gap-1 divide-y divide-slate-200">
        {DISPLAY_GUIDE_LOCALES.map((loc) => (
          <p
            key={loc}
            className="break-words pt-1 text-center text-[clamp(0.6875rem,1.05vh,0.875rem)] leading-snug text-slate-700 first:pt-0"
          >
            {translate(loc, "display.languageGuideFootnote")}
          </p>
        ))}
      </div>
    </div>
  );
}

export function JoinLanguageGuideStack({
  quizLanguages,
  variant = "panel",
}: JoinLanguageGuideStackProps) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <LanguageGuidePanelHeading />
      <div className="grid min-h-0 flex-1 grid-rows-3 gap-1 p-1 pt-1.5">
        {DISPLAY_GUIDE_LOCALES.map((guideLocale) => (
          <JoinLanguageGuideBlock
            key={guideLocale}
            quizLanguages={quizLanguages}
            guideLocale={guideLocale}
            variant={variant}
          />
        ))}
      </div>
      <div className="shrink-0 p-1 pt-0">
        <LanguageGuideFootnotes />
      </div>
    </div>
  );
}
