import { appConfig } from "@/config/appConfig";

export type UiLocale = "ja" | "en" | "zh" | "ms";

export const UI_LOCALES: readonly UiLocale[] = ["ja", "en", "zh", "ms"];

export const UI_LOCALE_STORAGE_KEY = "safety-quiz-ui-locale";

export const uiLocaleLabels: Record<UiLocale, string> = {
  ja: "日",
  en: "EN",
  zh: "中",
  ms: "MS",
};

export const uiLocaleFullLabels: Record<UiLocale, string> = {
  ja: "日本語",
  en: "English",
  zh: "中文",
  ms: "Malay",
};

/** appConfig.defaultUiLocale を返す */
export function isUiLocale(value: string | undefined | null): value is UiLocale {
  return value === "ja" || value === "en" || value === "zh" || value === "ms";
}

export function getDefaultUiLocale(): UiLocale {
  const d = appConfig.defaultUiLocale;
  if (isUiLocale(d)) return d;
  return "en";
}

export function parseUiLocale(value: string | undefined | null): UiLocale {
  if (isUiLocale(value)) return value;
  return getDefaultUiLocale();
}

export function getStoredUiLocale(): UiLocale {
  if (typeof window === "undefined") return getDefaultUiLocale();
  try {
    const stored = localStorage.getItem(UI_LOCALE_STORAGE_KEY);
    if (isUiLocale(stored)) return stored;
  } catch {
    /* ignore */
  }
  return getDefaultUiLocale();
}

/** documentElement.lang。既存は zh のみ地域付き */
export function htmlLangForUiLocale(locale: UiLocale): string {
  if (locale === "zh") return "zh-CN";
  return locale;
}
