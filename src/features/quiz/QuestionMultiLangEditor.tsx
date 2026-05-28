"use client";

import type { ChoiceLabel, Language, Question } from "@/types";
import { AutoGrowTextarea } from "@/components/AutoGrowTextarea";
import { Button } from "@/components/ui/Button";
import { getTranslation } from "./translationStatus";

const CHOICES: ChoiceLabel[] = ["A", "B", "C", "D"];

interface QuestionMultiLangEditorProps {
  question: Question;
  questionLabel: string;
  languages: Language[];
  quizLanguageCodes: string[];
  displayLanguageCodes: string[];
  onReorderDisplayLanguages: (codes: string[]) => void;
  onUpdateQuestion: (patch: Partial<Question>) => void;
  onUpdateTranslation: (
    langCode: string,
    field: string,
    value: string
  ) => void;
  onDelete: () => void;
  labels: {
    timeLimit: string;
    correctAnswer: string;
    order: string;
    questionText: string;
    choice: string;
    explanation: string;
    delete: string;
    notScored: string;
    moveLangLeft: string;
    moveLangRight: string;
    displayLangOrder: string;
  };
}

export function QuestionMultiLangEditor({
  question,
  questionLabel,
  languages,
  quizLanguageCodes,
  displayLanguageCodes,
  onReorderDisplayLanguages,
  onUpdateQuestion,
  onUpdateTranslation,
  onDelete,
  labels,
}: QuestionMultiLangEditorProps) {
  const editLangs = quizLanguageCodes
    .map((code) => languages.find((l) => l.code === code))
    .filter((l): l is Language => !!l);

  const displayIndex = (code: string) => displayLanguageCodes.indexOf(code);

  const moveLang = (code: string, direction: -1 | 1) => {
    const codes = [...displayLanguageCodes];
    const index = codes.indexOf(code);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= codes.length) return;
    [codes[index], codes[target]] = [codes[target], codes[index]];
    onReorderDisplayLanguages(codes);
  };

  const gridCols =
    editLangs.length > 0
      ? `repeat(${editLangs.length}, minmax(0, 1fr))`
      : "1fr";

  return (
    <section className="theme-panel flex min-h-0 flex-col rounded-xl p-4 md:p-5">
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--panel-border)] pb-3">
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

      <div className="mb-4 grid shrink-0 gap-3 sm:grid-cols-3">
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
            {CHOICES.map((c) => (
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

      <p className="theme-cell-label mb-2 shrink-0 text-xs font-medium">
        {labels.displayLangOrder}
      </p>

      {editLangs.length === 0 ? (
        <p className="theme-muted rounded-lg border border-dashed p-6 text-center text-sm">
          —
        </p>
      ) : (
        <div
          className="grid min-w-0 gap-x-2 gap-y-2 md:gap-x-3 md:gap-y-3"
          style={{ gridTemplateColumns: gridCols }}
        >
          {editLangs.map((lang) => {
            const dIdx = displayIndex(lang.code);
            const onDisplay = dIdx >= 0;
            return (
              <div
                key={`head-${lang.code}`}
                className="theme-cell-header flex items-center justify-between gap-1 overflow-hidden rounded-t-xl border-b-0 px-2 py-2"
              >
                <h4 className="min-w-0 truncate text-sm font-semibold">
                  {lang.name}
                </h4>
                {onDisplay && (
                  <div className="flex shrink-0 gap-0.5">
                    <button
                      type="button"
                      disabled={!(onDisplay && dIdx > 0)}
                      onClick={() => moveLang(lang.code, -1)}
                      className="theme-icon-btn rounded px-1.5 py-0.5 text-xs font-bold"
                      title={labels.moveLangLeft}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={
                        !(onDisplay && dIdx < displayLanguageCodes.length - 1)
                      }
                      onClick={() => moveLang(lang.code, 1)}
                      className="theme-icon-btn rounded px-1.5 py-0.5 text-xs font-bold"
                      title={labels.moveLangRight}
                    >
                      →
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {editLangs.map((lang) => {
            const tr = getTranslation(question, lang.code);
            return (
              <label
                key={`q-${lang.code}`}
                className="theme-cell flex h-full min-h-0 flex-col p-2 md:p-3"
              >
                <span className="theme-muted shrink-0 text-[10px] md:text-xs">
                  {labels.questionText}
                </span>
                <AutoGrowTextarea
                  minRows={3}
                  value={tr.text}
                  onChange={(v) => onUpdateTranslation(lang.code, "text", v)}
                />
              </label>
            );
          })}

          {CHOICES.map((choice) =>
            editLangs.map((lang) => {
              const tr = getTranslation(question, lang.code);
              const value = tr[`choice${choice}` as keyof typeof tr] as string;
              return (
                <label
                  key={`${choice}-${lang.code}`}
                  className="theme-cell-muted flex h-full min-h-[4.5rem] flex-col p-2 md:p-3"
                >
                  <span className="theme-cell-label shrink-0 text-[10px] font-bold md:text-xs">
                    {labels.choice}
                    {choice}
                  </span>
                <AutoGrowTextarea
                  minRows={2}
                  value={value}
                  onChange={(v) =>
                    onUpdateTranslation(lang.code, `choice${choice}`, v)
                  }
                />
                </label>
              );
            })
          )}

          {editLangs.map((lang) => {
            const tr = getTranslation(question, lang.code);
            return (
              <label
                key={`exp-${lang.code}`}
                className="theme-cell flex h-full min-h-0 flex-col rounded-b-xl p-2 md:p-3"
              >
                <span className="theme-muted shrink-0 text-[10px] md:text-xs">
                  {labels.explanation}
                </span>
                <AutoGrowTextarea
                  minRows={2}
                  value={tr.explanation}
                  onChange={(v) =>
                    onUpdateTranslation(lang.code, "explanation", v)
                  }
                />
              </label>
            );
          })}
        </div>
      )}
    </section>
  );
}
