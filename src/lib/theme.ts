export type MainTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "safety-quiz-main-theme";

export const mainThemeLabels: Record<MainTheme, string> = {
  light: "白基調",
  dark: "紺基調",
};

export function getStoredTheme(): MainTheme {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "dark" ? "dark" : "light";
}
