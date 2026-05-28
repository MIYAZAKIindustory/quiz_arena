import { appConfig } from "@/config/appConfig";

export type UiLocale = "ja" | "en" | "zh";

export const UI_LOCALE_STORAGE_KEY = "safety-quiz-ui-locale";

export const uiLocaleLabels: Record<UiLocale, string> = {
  ja: "日",
  en: "EN",
  zh: "中",
};

export const uiLocaleFullLabels: Record<UiLocale, string> = {
  ja: "日本語",
  en: "English",
  zh: "中文",
};

/** appConfig.defaultUiLocale を返す */
export function getDefaultUiLocale(): UiLocale {
  const d = appConfig.defaultUiLocale;
  if (d === "en" || d === "zh") return d;
  return "ja";
}

export function parseUiLocale(value: string | undefined | null): UiLocale {
  if (value === "en" || value === "zh" || value === "ja") return value;
  return getDefaultUiLocale();
}

export function getStoredUiLocale(): UiLocale {
  if (typeof window === "undefined") return getDefaultUiLocale();
  try {
    const stored = localStorage.getItem(UI_LOCALE_STORAGE_KEY);
    if (stored === "en" || stored === "zh" || stored === "ja") return stored;
  } catch {
    /* ignore */
  }
  return getDefaultUiLocale();
}
