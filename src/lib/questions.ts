import type { Question, QuestionTranslation, QuestionView } from "@/types";

export function getQuestionView(
  question: Question,
  languageCode: string
): QuestionView | null {
  const translation =
    question.translations.find((t) => t.languageCode === languageCode) ??
    question.translations[0];

  if (!translation) return null;

  return {
    id: question.id,
    text: translation.text,
    choiceA: translation.choiceA,
    choiceB: translation.choiceB,
    choiceC: translation.choiceC,
    choiceD: translation.choiceD,
    explanation: translation.explanation,
    timeLimitSeconds: question.timeLimitSeconds,
    isSample: question.isSample,
    order: question.order,
  };
}

export function emptyTranslation(languageCode: string): QuestionTranslation {
  return {
    languageCode,
    text: "",
    choiceA: "",
    choiceB: "",
    choiceC: "",
    choiceD: "",
    explanation: "",
  };
}

export function sortQuestions(questions: Question[]): Question[] {
  return [...questions].sort((a, b) => {
    if (a.isSample !== b.isSample) return a.isSample ? -1 : 1;
    return a.order - b.order;
  });
}
