"use client";

import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";

interface DeleteQuestionDialogProps {
  open: boolean;
  questionLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteQuestionDialog({
  open,
  questionLabel,
  onClose,
  onConfirm,
}: DeleteQuestionDialogProps) {
  const { t } = useLocale();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-question-title"
      onClick={onClose}
    >
      <div
        className="theme-panel w-full rounded-t-2xl p-5 shadow-2xl sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="delete-question-title"
          className="text-lg font-bold text-red-700"
        >
          {t("quiz.deleteQuestionTitle")}
        </h2>
        <p className="theme-emphasis mt-3 text-base">
          {t("quiz.deleteQuestionConfirm")}
        </p>
        <p className="theme-muted mt-2 text-sm">
          {t("quiz.deleteQuestionWarning")}
        </p>
        <p className="theme-danger-text mt-3 rounded-lg border border-red-400/50 bg-[var(--danger-soft-bg)] px-3 py-2 text-sm font-bold">
          {questionLabel}
        </p>
        <div className="mt-5 flex gap-2">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
          >
            {t("common.close")}
          </Button>
          <Button
            type="button"
            variant="danger"
            className="flex-1"
            onClick={onConfirm}
          >
            {t("quiz.deleteQuestionConfirmBtn")}
          </Button>
        </div>
      </div>
    </div>
  );
}
