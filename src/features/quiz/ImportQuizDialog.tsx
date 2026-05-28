"use client";

import { useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { parseImportFile } from "@/lib/storage/client-persist";
import type { Quiz } from "@/types";

interface ImportQuizDialogProps {
  open: boolean;
  busy?: boolean;
  onClose: () => void;
  onImport: (quizzes: Quiz[]) => void;
}

export function ImportQuizDialog({
  open,
  busy,
  onClose,
  onImport,
}: ImportQuizDialogProps) {
  const { t } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [pickedName, setPickedName] = useState("");

  if (!open) return null;

  const openPicker = () => {
    if (!busy) inputRef.current?.click();
  };

  const handleFile = async (file: File) => {
    setError("");
    setPickedName(file.name);
    try {
      const text = await file.text();
      const quizzes = parseImportFile(text);
      if (quizzes.length === 0) {
        setError(t("quiz.importEmpty"));
        return;
      }
      onImport(quizzes);
    } catch (e) {
      if (e instanceof Error && e.message === "NEWER_FORMAT") {
        setError(t("quiz.importNewerFormat"));
      } else {
        setError(t("quiz.importInvalid"));
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="theme-panel w-full rounded-t-2xl p-5 shadow-2xl sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="theme-accent-title text-lg font-bold">{t("quiz.importTitle")}</h2>
        <p className="theme-muted mt-2 text-sm">{t("quiz.importWarning")}</p>
        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
        <div className="mt-4">
          <button
            type="button"
            disabled={busy}
            onClick={openPicker}
            className="flex w-full min-h-[3rem] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-amber-400/80 bg-amber-50/80 px-4 py-4 text-center transition hover:border-amber-500 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-500/50 dark:bg-amber-950/20 dark:hover:bg-amber-950/30"
          >
            <span className="text-sm font-bold text-amber-800 dark:text-amber-200">
              {t("quiz.importPickFile")}
            </span>
            <span className="theme-muted text-xs">{t("quiz.importPickHint")}</span>
          </button>
          {pickedName && (
            <p className="theme-muted mt-2 truncate text-center text-xs">
              {pickedName}
            </p>
          )}
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-5">
          <Button type="button" variant="secondary" className="w-full" onClick={onClose}>
            {t("common.close")}
          </Button>
        </div>
      </div>
    </div>
  );
}
