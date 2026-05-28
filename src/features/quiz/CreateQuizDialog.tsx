"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";

interface CreateQuizDialogProps {
  open: boolean;
  busy?: boolean;
  onClose: () => void;
  onSubmit: (title: string) => void;
}

export function CreateQuizDialog({
  open,
  busy,
  onClose,
  onSubmit,
}: CreateQuizDialogProps) {
  const { t } = useLocale();
  const [name, setName] = useState("");

  useEffect(() => {
    if (open) setName("");
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-quiz-title"
      onClick={onClose}
    >
      <form
        className="theme-panel w-full rounded-t-2xl p-5 shadow-2xl sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 id="create-quiz-title" className="theme-accent-title text-lg font-bold">
          {t("quiz.createQuizTitle")}
        </h2>
        <label className="mt-4 block">
          <span className="theme-muted text-sm">{t("quiz.quizTitle")}</span>
          <input
            autoFocus
            className="theme-input mt-1 w-full rounded-lg px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("host.newQuizNamePrompt")}
            disabled={busy}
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
          <Button type="submit" className="flex-1" disabled={busy || !name.trim()}>
            {busy ? t("common.saving") : t("host.createQuizConfig")}
          </Button>
        </div>
      </form>
    </div>
  );
}
