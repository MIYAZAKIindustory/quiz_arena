"use client";

import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import type { Quiz } from "@/types";

interface QuizConfigBarProps {
  quizzes: Quiz[];
  selectedId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: () => void;
  onExport: () => void;
  onImport: () => void;
  canDelete: boolean;
}

export function QuizConfigBar({
  quizzes,
  selectedId,
  onSelect,
  onCreate,
  onDelete,
  onExport,
  onImport,
  canDelete,
}: QuizConfigBarProps) {
  const { t } = useLocale();

  return (
    <div className="theme-subbar px-4 py-2.5 shadow-sm md:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 md:gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2">
          <span className="theme-muted shrink-0 text-xs font-bold uppercase">
            {t("host.quizConfig")}
          </span>
          <select
            className="theme-input min-w-0 flex-1 rounded-lg px-3 py-2 text-sm font-medium"
            value={selectedId}
            onChange={(e) => onSelect(e.target.value)}
          >
            {quizzes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.title}
              </option>
            ))}
          </select>
        </label>
        <Button size="sm" variant="secondary" onClick={onCreate}>
          + {t("host.createQuizConfig")}
        </Button>
        <Button size="sm" variant="secondary" onClick={onExport}>
          {t("quiz.export")}
        </Button>
        <Button size="sm" variant="secondary" onClick={onImport}>
          {t("quiz.import")}
        </Button>
        <Button size="sm" variant="danger" disabled={!canDelete} onClick={onDelete}>
          {t("quiz.deleteConfig")}
        </Button>
      </div>
    </div>
  );
}
