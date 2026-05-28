import { appConfig } from "@/config/appConfig";
import { createSampleQuestion } from "@/lib/sample-question";
import type { AppStore, Language, Question, Quiz } from "@/types";

/** サーバー常駐サンプル（1件のみディスク永続） */
export const BUILTIN_SAMPLE_QUIZ_ID =
  "00000000-0000-4000-8000-000000000001";

function makeId(): string {
  return crypto.randomUUID();
}

const defaultLanguages: Language[] = [
  { id: makeId(), code: "ja", name: "日本語" },
  { id: makeId(), code: "en", name: "English" },
  { id: makeId(), code: "zh", name: "中文" },
];

function regularQuestions(): Question[] {
  return [
    {
      id: makeId(),
      order: 1,
      correctAnswer: "B",
      timeLimitSeconds: 30,
      isSample: false,
      translations: [
        {
          languageCode: "ja",
          text: "地球の衛星はどれ？",
          choiceA: "太陽",
          choiceB: "月",
          choiceC: "火星",
          choiceD: "木星",
          explanation: "地球の自然衛星は月です。",
        },
        {
          languageCode: "en",
          text: "Which is Earth's natural satellite?",
          choiceA: "The Sun",
          choiceB: "The Moon",
          choiceC: "Mars",
          choiceD: "Jupiter",
          explanation: "Earth's natural satellite is the Moon.",
        },
        {
          languageCode: "zh",
          text: "地球的卫星是哪一个？",
          choiceA: "太阳",
          choiceB: "月亮",
          choiceC: "火星",
          choiceD: "木星",
          explanation: "地球的天然卫星是月亮。",
        },
      ],
    },
    {
      id: makeId(),
      order: 2,
      correctAnswer: "C",
      timeLimitSeconds: 30,
      isSample: false,
      translations: [
        {
          languageCode: "ja",
          text: "1年は何ヶ月？",
          choiceA: "10ヶ月",
          choiceB: "11ヶ月",
          choiceC: "12ヶ月",
          choiceD: "13ヶ月",
          explanation: "1年は12ヶ月です。",
        },
        {
          languageCode: "en",
          text: "How many months are in one year?",
          choiceA: "10",
          choiceB: "11",
          choiceC: "12",
          choiceD: "13",
          explanation: "One year has 12 months.",
        },
        {
          languageCode: "zh",
          text: "一年有多少个月？",
          choiceA: "10个月",
          choiceB: "11个月",
          choiceC: "12个月",
          choiceD: "13个月",
          explanation: "一年有12个月。",
        },
      ],
    },
  ];
}

export function createBuiltinSampleQuiz(): Quiz {
  const now = new Date().toISOString();
  return {
    id: BUILTIN_SAMPLE_QUIZ_ID,
    title: "サンプルクイズ",
    participationCode: appConfig.defaultParticipationCode,
    adminPin: appConfig.defaultAdminPin,
    prizeCount: appConfig.defaultPrizeCount,
    languages: defaultLanguages.map((l) => ({ ...l })),
    quizLanguageCodes: ["ja", "en", "zh"],
    displayLanguageCodes: ["ja", "en", "zh"],
    questions: [
      createSampleQuestion({ id: makeId() }),
      ...regularQuestions(),
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function createInitialStore(): AppStore {
  return {
    languages: defaultLanguages,
    quizzes: [createBuiltinSampleQuiz()],
    runtimeQuizzes: [],
    sessions: [],
    participants: [],
    answers: [],
  };
}
