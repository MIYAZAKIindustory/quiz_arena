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

export function parseUiLocale(value: string | undefined | null): UiLocale {
  if (value === "en" || value === "zh") return value;
  return "ja";
}

export function getStoredUiLocale(): UiLocale {
  if (typeof window === "undefined") return "ja";
  try {
    const stored = localStorage.getItem(UI_LOCALE_STORAGE_KEY);
    if (stored === "en" || stored === "zh") return stored;
  } catch {
    /* ignore */
  }
  return "ja";
}
