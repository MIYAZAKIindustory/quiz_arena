import { LANGUAGE_CATALOG } from "@/config/languageCatalog";
import { emptyTranslation } from "@/lib/questions";
import type { Question, QuestionTranslation } from "@/types";

/** 既定サンプル問題の訳（ja / en / zh / ms は個別定義、他言語は en にフォールバック） */
export const SAMPLE_DEMO_TRANSLATIONS: Record<string, QuestionTranslation> = {
  ja: {
    languageCode: "ja",
    text: "次のうち、赤い食べ物はどれ？",
    choiceA: "トマト",
    choiceB: "きゅうり",
    choiceC: "バナナ",
    choiceD: "ブロッコリー",
    explanation: "サンプル問題です（得点には含まれません）。",
  },
  en: {
    languageCode: "en",
    text: "Which of the following is a red food?",
    choiceA: "Tomato",
    choiceB: "Cucumber",
    choiceC: "Banana",
    choiceD: "Broccoli",
    explanation: "Sample question (not scored).",
  },
  zh: {
    languageCode: "zh",
    text: "以下哪一种是红色的食物？",
    choiceA: "番茄",
    choiceB: "黄瓜",
    choiceC: "香蕉",
    choiceD: "西兰花",
    explanation: "示例题（不计分）。",
  },
  ms: {
    languageCode: "ms",
    text: "Antara berikut, yang manakah makanan berwarna merah?",
    choiceA: "Tomato",
    choiceB: "Timun",
    choiceC: "Pisang",
    choiceD: "Brokoli",
    explanation: "Soalan contoh (tidak diambil kira).",
  },
};

const ALL_CATALOG_CODES = LANGUAGE_CATALOG.map((l) => l.code);

export function sampleQuestionTranslationsFor(
  languageCodes: string[] = ALL_CATALOG_CODES
): QuestionTranslation[] {
  return languageCodes.map(
    (code) =>
      SAMPLE_DEMO_TRANSLATIONS[code] ?? {
        ...emptyTranslation(code),
        ...SAMPLE_DEMO_TRANSLATIONS.en,
        languageCode: code,
      }
  );
}

export function createSampleQuestion(options?: {
  id?: string;
  languageCodes?: string[];
}): Question {
  const codes = options?.languageCodes ?? ALL_CATALOG_CODES;
  return {
    id: options?.id ?? crypto.randomUUID(),
    order: 0,
    correctAnswer: "A",
    timeLimitSeconds: 30,
    isSample: true,
    translations: sampleQuestionTranslationsFor(codes),
  };
}
