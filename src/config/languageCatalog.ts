import type { Language } from "@/types";

/** 基本設定で選べる言語の一覧（手入力不要） */
export const LANGUAGE_CATALOG: readonly Language[] = [
  { id: "catalog-ja", code: "ja", name: "日本語" },
  { id: "catalog-en", code: "en", name: "English" },
  { id: "catalog-zh", code: "zh", name: "中文" },
  { id: "catalog-ko", code: "ko", name: "한국어" },
  { id: "catalog-vi", code: "vi", name: "Tiếng Việt" },
  { id: "catalog-th", code: "th", name: "ไทย" },
  { id: "catalog-id", code: "id", name: "Bahasa Indonesia" },
  { id: "catalog-ms", code: "ms", name: "Malay" },
  { id: "catalog-tl", code: "tl", name: "Filipino" },
  { id: "catalog-my", code: "my", name: "မြန်မာ" },
  { id: "catalog-ne", code: "ne", name: "नेपाली" },
  { id: "catalog-ta", code: "ta", name: "தமிழ்" },
  { id: "catalog-pt", code: "pt", name: "Português" },
  { id: "catalog-es", code: "es", name: "Español" },
  { id: "catalog-fr", code: "fr", name: "Français" },
  { id: "catalog-de", code: "de", name: "Deutsch" },
  { id: "catalog-ru", code: "ru", name: "Русский" },
];

export function catalogLanguage(code: string): Language | undefined {
  return LANGUAGE_CATALOG.find((l) => l.code === code);
}
