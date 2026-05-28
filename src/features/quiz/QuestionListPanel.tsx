"use client";

import type { Language, Question } from "@/types";
import {
  getTranslationStatus,
  statusIcon,
  type TranslationFillStatus,
} from "./translationStatus";

interface QuestionListPanelProps {
  title: string;
  questions: Question[];
  languages: Language[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  getLabel: (q: Question, index: number) => string;
  statusLabels: Record<TranslationFillStatus, string>;
}

export function QuestionListPanel({
  title,
  questions,
  languages,
  selectedId,
  onSelect,
  getLabel,
  statusLabels,
}: QuestionListPanelProps) {
  return (
    <aside className="theme-panel flex flex-col rounded-xl lg:max-h-[calc(100vh-12rem)] lg:overflow-hidden">
      <div className="border-b border-[var(--panel-border)] p-3">
        <h2 className="text-sm font-bold text-amber-700">{title}</h2>
      </div>
      <ul className="flex gap-2 overflow-x-auto p-2 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
        {questions.map((q, idx) => {
          const selected = q.id === selectedId;
          return (
            <li key={q.id} className="shrink-0 lg:shrink">
              <button
                type="button"
                onClick={() => onSelect(q.id)}
                className={`w-full min-w-[10rem] rounded-lg border-2 px-3 py-2.5 text-left transition lg:min-w-0 ${
                  selected
                    ? "border-amber-500 bg-amber-50"
                    : "border-transparent hover:bg-slate-50"
                }`}
              >
                <p className="truncate text-sm font-bold">{getLabel(q, idx)}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {languages.map((lang) => {
                    const status = getTranslationStatus(q, lang.code);
                    return (
                      <span
                        key={lang.id}
                        title={`${lang.name}: ${statusLabels[status]}`}
                        className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold md:text-xs ${
                          status === "complete"
                            ? "bg-emerald-100 text-emerald-800"
                            : status === "partial"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span>{statusIcon(status)}</span>
                        <span>{lang.code}</span>
                      </span>
                    );
                  })}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
