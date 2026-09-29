import { MAX_QUIZ_LANGUAGES } from "@/config/languageConfig";
import type { Language, Quiz } from "@/types";

/** 言語設定APIが空でも参加画面で使える既定言語 */
export const FALLBACK_QUIZ_LANGUAGES: Language[] = [
  { id: "ja", code: "ja", name: "日本語" },
  { id: "en", code: "en", name: "English" },
  { id: "zh", code: "zh", name: "中文" },
];

const FALLBACK_NAMES: Record<string, string> = {
  ja: "日本語",
  en: "English",
  zh: "中文",
  ms: "Malay",
};

export function resolveLanguage(
  code: string,
  catalog: Language[]
): Language {
  const source = catalog.length > 0 ? catalog : FALLBACK_QUIZ_LANGUAGES;
  return (
    source.find((l) => l.code === code) ?? {
      id: code,
      code,
      name: FALLBACK_NAMES[code] ?? code,
    }
  );
}

export function languageNameMap(
  codes: string[],
  catalog: Language[]
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const code of codes) {
    map[code] = resolveLanguage(code, catalog).name;
  }
  return map;
}

/** クイズで使う言語一覧（参加者の選択肢・最大5） */
export function getQuizLanguages(
  quiz: Quiz,
  globalCatalog: Language[] = []
): Language[] {
  const defs =
    quiz.languages?.length > 0
      ? quiz.languages
      : globalCatalog.length > 0
        ? globalCatalog
        : FALLBACK_QUIZ_LANGUAGES;

  const codes =
    quiz.quizLanguageCodes?.length > 0
      ? quiz.quizLanguageCodes
      : (() => {
          const fromQuestions = new Set<string>();
          for (const question of quiz.questions) {
            for (const tr of question.translations) {
              if (tr.languageCode.trim()) {
                fromQuestions.add(tr.languageCode.trim());
              }
            }
          }
          return fromQuestions.size > 0
            ? Array.from(fromQuestions).slice(0, MAX_QUIZ_LANGUAGES)
            : defs.map((l) => l.code);
        })();

  return codes
    .slice(0, MAX_QUIZ_LANGUAGES)
    .map((code) => resolveLanguage(code, defs));
}

/** @deprecated use getQuizLanguages */
export function getLanguagesForQuiz(
  quiz: Quiz,
  catalog: Language[]
): Language[] {
  return getQuizLanguages(quiz, catalog);
}
