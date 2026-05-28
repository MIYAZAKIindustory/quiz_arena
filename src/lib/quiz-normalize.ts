import {
  MAX_DISPLAY_LANGUAGES,
  MAX_QUIZ_LANGUAGES,
} from "@/config/languageConfig";
import type { Language, Question, Quiz } from "@/types";

const DEFAULT_QUIZ_LANGS = ["ja", "en", "zh"];

const DEFAULT_LANGUAGE_DEFS: Language[] = [
  { id: "ja", code: "ja", name: "日本語" },
  { id: "en", code: "en", name: "English" },
  { id: "zh", code: "zh", name: "中文" },
];

export function normalizeQuizLanguageCodes(
  codes: string[] | undefined,
  fallback?: string[]
): string[] {
  const base = (codes?.length ? codes : fallback ?? DEFAULT_QUIZ_LANGS).filter(
    Boolean
  );
  const unique = [...new Set(base)];
  const sliced = unique.slice(0, MAX_QUIZ_LANGUAGES);
  return sliced.length > 0 ? sliced : ["ja"];
}

export function normalizeDisplayLanguages(
  codes: string[] | undefined,
  allowed?: string[]
): string[] {
  let unique = [...new Set((codes ?? []).filter(Boolean))];
  if (allowed?.length) {
    unique = unique.filter((c) => allowed.includes(c));
  }
  if (unique.length === 0 && allowed?.length) {
    unique = allowed.slice(0, MAX_DISPLAY_LANGUAGES);
  }
  if (unique.length === 0) {
    unique = (allowed?.length ? allowed : DEFAULT_QUIZ_LANGS).slice(
      0,
      MAX_DISPLAY_LANGUAGES
    );
  }
  return unique.slice(0, MAX_DISPLAY_LANGUAGES);
}

export function normalizeQuizLanguages(
  languages: Language[] | undefined,
  fallbackCatalog?: Language[]
): Language[] {
  const base =
    languages?.length && languages.some((l) => l.code.trim())
      ? languages
      : (fallbackCatalog?.length ? fallbackCatalog : DEFAULT_LANGUAGE_DEFS);

  const seen = new Set<string>();
  const result: Language[] = [];
  for (const lang of base) {
    const code = lang.code.trim();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    result.push({
      id: lang.id || code,
      code,
      name: lang.name.trim() || code,
    });
    if (result.length >= MAX_QUIZ_LANGUAGES) break;
  }
  return result.length > 0 ? result : DEFAULT_LANGUAGE_DEFS.slice(0, 3);
}

function codesFromQuestionTranslations(quiz: Quiz): string[] {
  const set = new Set<string>();
  for (const question of quiz.questions) {
    for (const tr of question.translations) {
      if (tr.languageCode.trim()) set.add(tr.languageCode.trim());
    }
  }
  return Array.from(set);
}

/** サンプル問題は1問のみ（先頭のサンプルを残し、以降は通常問題に降格） */
export function enforceSingleSampleQuestion(questions: Question[]): Question[] {
  let sampleKept = false;
  return questions.map((q) => {
    if (!q.isSample) return q;
    if (sampleKept) return { ...q, isSample: false };
    sampleKept = true;
    return q;
  });
}

export function normalizeQuiz(
  quiz: Quiz,
  globalCatalog?: Language[] | string[]
): Quiz {
  const catalogLangs: Language[] = Array.isArray(globalCatalog)
    ? globalCatalog.length > 0 && typeof globalCatalog[0] === "string"
      ? (globalCatalog as string[]).map((code) => ({
          id: code,
          code,
          name: code,
        }))
      : (globalCatalog as Language[])
    : [];

  const languages = normalizeQuizLanguages(quiz.languages, catalogLangs);
  const languageCodes = languages.map((l) => l.code);
  const fromQuestions = codesFromQuestionTranslations(quiz);

  const quizLanguageCodes = normalizeQuizLanguageCodes(
    quiz.quizLanguageCodes?.length
      ? quiz.quizLanguageCodes
      : fromQuestions.length
        ? fromQuestions.filter((c) => languageCodes.includes(c))
        : languageCodes,
    languageCodes
  );

  const displayLanguageCodes = normalizeDisplayLanguages(
    quiz.displayLanguageCodes,
    quizLanguageCodes
  );

  return {
    ...quiz,
    languages,
    quizLanguageCodes,
    displayLanguageCodes,
    questions: enforceSingleSampleQuestion(quiz.questions ?? []),
  };
}

/** 自動保存の変更判定用（updatedAt は除外） */
export function quizContentFingerprint(quiz: Quiz): string {
  const normalized = normalizeQuiz(quiz);
  const { updatedAt: _u, ...content } = normalized;
  return JSON.stringify(content);
}
