import type { Question, QuestionTranslation } from "@/types";
import { emptyTranslation } from "@/lib/questions";

export type TranslationFillStatus = "complete" | "partial" | "empty";

export function getTranslation(
  question: Question,
  languageCode: string
): QuestionTranslation {
  return (
    question.translations.find((t) => t.languageCode === languageCode) ??
    emptyTranslation(languageCode)
  );
}

export function getTranslationStatus(
  question: Question,
  languageCode: string
): TranslationFillStatus {
  const tr = getTranslation(question, languageCode);
  const fields = [
    tr.text,
    tr.choiceA,
    tr.choiceB,
    tr.choiceC,
    tr.choiceD,
    tr.explanation,
  ];
  const filled = fields.filter((f) => f.trim().length > 0).length;

  if (filled === 0) return "empty";
  const coreFilled = [tr.text, tr.choiceA, tr.choiceB, tr.choiceC, tr.choiceD].every(
    (f) => f.trim().length > 0
  );
  if (coreFilled) return "complete";
  return "partial";
}

export function statusIcon(status: TranslationFillStatus): string {
  switch (status) {
    case "complete":
      return "✓";
    case "partial":
      return "△";
    default:
      return "○";
  }
}
