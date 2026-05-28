"use client";

import type { Language, Question } from "@/types";
import { Button } from "@/components/ui/Button";
import {
  getTranslationStatus,
  statusIcon,
  type TranslationFillStatus,
} from "./translationStatus";

interface QuestionEditorRailProps {
  title: string;
  questions: Question[];
  languages: Language[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  sampleLabel: string;
  addSampleLabel: string;
  addQuestionLabel: string;
  hasSample: boolean;
  onAddSample: () => void;
  onAddQuestion: () => void;
  statusLabels: Record<TranslationFillStatus, string>;
}

export function QuestionEditorRail({
  title,
  questions,
  languages,
  selectedId,
  onSelect,
  sampleLabel,
  addSampleLabel,
  addQuestionLabel,
  hasSample,
  onAddSample,
  onAddQuestion,
  statusLabels,
}: QuestionEditorRailProps) {
  let questionNumber = 0;

  return (
    <div className="theme-panel rounded-xl p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="theme-cell-label text-xs font-bold">{title}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={hasSample}
            onClick={onAddSample}
          >
            {addSampleLabel}
          </Button>
          <Button size="sm" onClick={onAddQuestion}>
            {addQuestionLabel}
          </Button>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {questions.map((q) => {
          const isCurrent = q.id === selectedId;
          const label = q.isSample ? sampleLabel : `Q${++questionNumber}`;

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelect(q.id)}
              className={`flex shrink-0 min-w-[4.5rem] flex-col rounded-lg px-3 py-2 text-left transition ${
                isCurrent ? "theme-rail-btn-active" : "theme-rail-btn"
              }`}
              aria-current={isCurrent ? "step" : undefined}
            >
              <span className="text-sm font-bold">{label}</span>
              <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                {languages.map((lang) => {
                  const status = getTranslationStatus(q, lang.code);
                  return (
                    <span
                      key={lang.id}
                      title={`${lang.name}: ${statusLabels[status]}`}
                      className={`rounded px-1 text-[9px] font-bold ${
                        isCurrent
                          ? "bg-slate-900/20 text-slate-900"
                          : status === "complete"
                            ? "theme-status-complete"
                            : status === "partial"
                              ? "theme-status-partial"
                              : "theme-status-empty"
                      }`}
                    >
                      {statusIcon(status)}
                      {lang.code}
                    </span>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
