"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";

interface DeleteQuizDialogProps {
  open: boolean;
  quizTitle: string;
  busy?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteQuizDialog({
  open,
  quizTitle,
  busy,
  onClose,
  onConfirm,
}: DeleteQuizDialogProps) {
  const { t } = useLocale();
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (open) setTyped("");
  }, [open, quizTitle]);

  if (!open) return null;

  const matches = typed.trim() === quizTitle.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-quiz-title"
      onClick={onClose}
    >
      <div
        className="theme-panel w-full rounded-t-2xl p-5 shadow-2xl sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="delete-quiz-title" className="text-lg font-bold text-red-700">
          {t("quiz.deleteConfigTitle")}
        </h2>
        <p className="theme-emphasis mt-3 text-base">
          {t("quiz.deleteConfigConfirm")}
        </p>
        <p className="theme-muted mt-2 text-sm">{t("quiz.deleteConfigWarning")}</p>
        <p className="theme-danger-text mt-3 rounded-lg border border-red-400/50 bg-[var(--danger-soft-bg)] px-3 py-2 text-sm font-bold">
          {quizTitle}
        </p>
        <label className="mt-4 block">
          <span className="theme-muted text-sm">{t("quiz.deleteConfigTypeHint")}</span>
          <input
            autoFocus
            className="theme-input mt-1 w-full rounded-lg px-3 py-2"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={quizTitle}
            disabled={busy}
            autoComplete="off"
          />
        </label>
        <div className="mt-5 flex gap-2">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            disabled={busy}
            onClick={onClose}
          >
            {t("common.close")}
          </Button>
          <Button
            type="button"
            variant="danger"
            className="flex-1"
            disabled={busy || !matches}
            onClick={onConfirm}
          >
            {busy ? t("common.saving") : t("quiz.deleteConfigConfirmBtn")}
          </Button>
        </div>
      </div>
    </div>
  );
}
