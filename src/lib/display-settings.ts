/** メインモニター QR 画面：言語説明パネルの表示（司会と同期・localStorage） */
export const DISPLAY_LANG_GUIDE_KEY = "quiz-arena-display-lang-guide";

export function getDisplayLangGuideEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(DISPLAY_LANG_GUIDE_KEY) !== "0";
  } catch {
    return true;
  }
}

export const DISPLAY_SETTINGS_EVENT = "quiz-arena-display-settings-changed";

export function setDisplayLangGuideEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DISPLAY_LANG_GUIDE_KEY, enabled ? "1" : "0");
    window.dispatchEvent(new CustomEvent(DISPLAY_SETTINGS_EVENT));
  } catch {
    /* ignore */
  }
}
