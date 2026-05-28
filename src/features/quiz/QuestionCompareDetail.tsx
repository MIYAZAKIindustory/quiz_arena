"use client";

import type { ChoiceLabel, Language, Question } from "@/types";
import { Button } from "@/components/ui/Button";
import { getTranslation } from "./translationStatus";

interface QuestionCompareDetailProps {
  question: Question;
  questionLabel: string;
  languages: Language[];
  langLeft: string;
  langRight: string;
  onLangLeftChange: (code: string) => void;
  onLangRightChange: (code: string) => void;
  onSwapLanguages: () => void;
  onUpdateQuestion: (patch: Partial<Question>) => void;
  onUpdateTranslation: (
    langCode: string,
    field: string,
    value: string
  ) => void;
  onDelete: () => void;
  labels: {
    compareTitle: string;
    leftLang: string;
    rightLang: string;
    swap: string;
    timeLimit: string;
    correctAnswer: string;
    order: string;
    questionText: string;
    choice: string;
    explanation: string;
    delete: string;
    notScored: string;
    selectQuestion: string;
  };
}

function LanguageColumn({
  lang,
  question,
  labels,
  onUpdateTranslation,
}: {
  lang: Language;
  question: Question;
  labels: QuestionCompareDetailProps["labels"];
  onUpdateTranslation: (langCode: string, field: string, value: string) => void;
}) {
  const tr = getTranslation(question, lang.code);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-[var(--panel-border)] bg-slate-50/50 p-3 md:p-4">
      <h4 className="border-b border-amber-200 pb-2 text-sm font-bold text-amber-800">
        {lang.name}
        <span className="theme-muted ml-2 text-xs font-normal">({lang.code})</span>
      </h4>

      <label className="block">
        <span className="theme-muted text-xs">{labels.questionText}</span>
        <textarea
          rows={3}
          className="theme-input mt-1 w-full rounded px-3 py-2 text-sm"
          value={tr.text}
          onChange={(e) => onUpdateTranslation(lang.code, "text", e.target.value)}
        />
      </label>

      {(["A", "B", "C", "D"] as const).map((choice) => (
        <label key={choice} className="block">
          <span className="theme-muted text-xs">
            {labels.choice}
            {choice}
          </span>
          <input
            className="theme-input mt-1 w-full rounded px-3 py-2 text-sm"
            value={tr[`choice${choice}` as keyof typeof tr] as string}
            onChange={(e) =>
              onUpdateTranslation(lang.code, `choice${choice}`, e.target.value)
            }
          />
        </label>
      ))}

      <label className="block">
        <span className="theme-muted text-xs">{labels.explanation}</span>
        <textarea
          rows={2}
          className="theme-input mt-1 w-full rounded px-3 py-2 text-sm"
          value={tr.explanation}
          onChange={(e) =>
            onUpdateTranslation(lang.code, "explanation", e.target.value)
          }
        />
      </label>
    </div>
  );
}

export function QuestionCompareDetail({
  question,
  questionLabel,
  languages,
  langLeft,
  langRight,
  onLangLeftChange,
  onLangRightChange,
  onSwapLanguages,
  onUpdateQuestion,
  onUpdateTranslation,
  onDelete,
  labels,
}: QuestionCompareDetailProps) {
  const leftLang = languages.find((l) => l.code === langLeft) ?? languages[0];
  const rightLang = languages.find((l) => l.code === langRight) ?? languages[1];

  return (
    <section className="theme-panel flex min-w-0 flex-1 flex-col rounded-xl p-4 md:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--panel-border)] pb-3">
        <h3 className="text-lg font-bold">
          {questionLabel}
          {question.isSample && (
            <span className="ml-2 text-xs font-normal text-amber-600">
              {labels.notScored}
            </span>
          )}
        </h3>
        <Button size="sm" variant="danger" onClick={onDelete}>
          {labels.delete}
        </Button>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <label>
          <span className="theme-muted text-xs">{labels.timeLimit}</span>
          <input
            type="number"
            min={5}
            className="theme-input mt-1 w-full rounded px-2 py-1.5"
            value={question.timeLimitSeconds}
            onChange={(e) =>
              onUpdateQuestion({ timeLimitSeconds: Number(e.target.value) })
            }
          />
        </label>
        <label>
          <span className="theme-muted text-xs">{labels.correctAnswer}</span>
          <select
            className="theme-input mt-1 w-full rounded px-2 py-1.5"
            value={question.correctAnswer}
            onChange={(e) =>
              onUpdateQuestion({
                correctAnswer: e.target.value as ChoiceLabel,
              })
            }
          >
            {(["A", "B", "C", "D"] as const).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        {!question.isSample && (
          <label>
            <span className="theme-muted text-xs">{labels.order}</span>
            <input
              type="number"
              className="theme-input mt-1 w-full rounded px-2 py-1.5"
              value={question.order}
              onChange={(e) =>
                onUpdateQuestion({ order: Number(e.target.value) })
              }
            />
          </label>
        )}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-amber-700">{labels.compareTitle}</span>
        <select
          className="theme-input rounded px-2 py-1 text-sm"
          value={langLeft}
          onChange={(e) => onLangLeftChange(e.target.value)}
        >
          {languages.map((l) => (
            <option key={l.id} value={l.code}>
              {labels.leftLang}: {l.name}
            </option>
          ))}
        </select>
        <select
          className="theme-input rounded px-2 py-1 text-sm"
          value={langRight}
          onChange={(e) => onLangRightChange(e.target.value)}
        >
          {languages.map((l) => (
            <option key={l.id} value={l.code}>
              {labels.rightLang}: {l.name}
            </option>
          ))}
        </select>
        <Button size="sm" variant="secondary" onClick={onSwapLanguages}>
          {labels.swap}
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        {leftLang && (
          <LanguageColumn
            lang={leftLang}
            question={question}
            labels={labels}
            onUpdateTranslation={onUpdateTranslation}
          />
        )}
        {rightLang && langRight !== langLeft && (
          <LanguageColumn
            lang={rightLang}
            question={question}
            labels={labels}
            onUpdateTranslation={onUpdateTranslation}
          />
        )}
        {langRight === langLeft && languages.length > 1 && (
          <p className="theme-muted flex min-h-[12rem] flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm">
            {labels.selectQuestion}
          </p>
        )}
      </div>
    </section>
  );
}
