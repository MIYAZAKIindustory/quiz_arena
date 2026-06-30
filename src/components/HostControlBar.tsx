"use client";

import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { useDisplayLangGuide } from "@/hooks/useDisplayLangGuide";
import {
  buildSessionSteps,
  sessionToStep,
  stepIndex,
} from "@/lib/session-steps";
import type { Question, QuizSession } from "@/types";

interface HostControlBarProps {
  sessionId: string;
  session: QuizSession | undefined;
  questions: Question[];
  prizeCount?: number;
  participantCount?: number;
  busy: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onStart: () => void;
  onOpenQr: () => void;
  onToggleRevealMode: () => void;
}

export function HostControlBar({
  sessionId,
  session,
  questions,
  prizeCount = 20,
  participantCount = 0,
  busy,
  onPrevious,
  onNext,
  onStart,
  onOpenQr,
  onToggleRevealMode,
}: HostControlBarProps) {
  const { t } = useLocale();
  const { enabled: langGuideOnMonitor, toggle: toggleLangGuide } =
    useDisplayLangGuide();

  const steps = buildSessionSteps(questions);
  const current = session ? sessionToStep(session) : null;
  const idx = current ? stepIndex(steps, current) : -1;
  const canBack = idx > 0 || !!session?.answerRevealed;
  const canNext = idx >= 0 && idx < steps.length - 1;
  const isLobby = session?.phase === "lobby";
  const isFinished = session?.phase === "finished";
  const onQuestion =
    session?.phase === "sample" || session?.phase === "question";
  const revealMode = session?.revealAnswerAfterQuestion ?? false;
  const answerRevealed = session?.answerRevealed ?? false;

  let nextLabel = `${t("common.next")} →`;
  if (revealMode && onQuestion && !answerRevealed) {
    nextLabel = `${t("host.showCorrectAnswer")} →`;
  } else if (revealMode && onQuestion && answerRevealed) {
    nextLabel = `${t("host.nextQuestion")} →`;
  }

  const actionBtn =
    "flex min-h-[3.5rem] w-full items-center justify-center rounded-xl border-2 border-slate-200 bg-white px-3 py-3 text-center font-bold shadow-sm transition hover:border-amber-400 hover:bg-amber-50/50 disabled:opacity-50";

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <p className="text-center text-xs font-bold uppercase tracking-wide text-slate-500">
        {t("host.controlTitle")}
      </p>

      <div className="grid grid-cols-3 gap-2 md:gap-3">
        <Button
          size="lg"
          variant="secondary"
          className="min-h-[4rem] w-full text-base"
          disabled={busy || !canBack}
          onClick={onPrevious}
        >
          ← {t("common.previous")}
        </Button>

        {isLobby ? (
          <Button
            size="lg"
            className="min-h-[4rem] w-full text-base"
            disabled={busy}
            onClick={onStart}
          >
            {t("host.startQuizBtn")}
          </Button>
        ) : isFinished ? (
          <Link href={`/display/${sessionId}`} target="_blank" className="block">
            <Button size="lg" className="min-h-[4rem] w-full text-base">
              {t("host.toResults")}
            </Button>
          </Link>
        ) : (
          <div className="flex min-h-[4rem] flex-col items-center justify-center rounded-xl border-2 border-amber-200 bg-amber-50 px-2 text-center font-black text-amber-900">
            <span className="text-lg">
              {answerRevealed
                ? t("host.answerRevealing")
                : current?.kind === "sample"
                  ? t("host.stepSample")
                  : current?.kind === "question"
                    ? `Q${current.index + 1}`
                    : "—"}
            </span>
          </div>
        )}

        <Button
          size="lg"
          className="min-h-[4rem] w-full text-base"
          disabled={busy || !canNext}
          onClick={onNext}
        >
          {nextLabel}
        </Button>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
        <button type="button" className={actionBtn} onClick={onOpenQr}>
          {t("host.openQr")}
        </button>
        <Link href={`/display/${sessionId}/qr`} target="_blank" className={actionBtn}>
          {t("host.monitorQr")}
        </Link>
        <Link href={`/display/${sessionId}`} target="_blank" className={actionBtn}>
          {t("host.openDisplay")}
        </Link>
        <button
          type="button"
          className={`${actionBtn} ${
            langGuideOnMonitor ? "border-emerald-300 bg-emerald-50/80" : ""
          }`}
          onClick={toggleLangGuide}
        >
          {langGuideOnMonitor
            ? t("host.hideLangGuideOnMonitor")
            : t("host.showLangGuideOnMonitor")}
        </button>
        <button
          type="button"
          className={`${actionBtn} sm:col-span-2 ${
            revealMode ? "border-sky-300 bg-sky-50/80" : ""
          }`}
          disabled={busy || isFinished}
          onClick={onToggleRevealMode}
        >
          {revealMode ? t("host.revealAnswerOn") : t("host.revealAnswerOff")}
        </button>
        <a
          href={`/api/session/${sessionId}/export`}
          download
          className={`${actionBtn} ${participantCount === 0 ? "pointer-events-none opacity-50" : ""}`}
          aria-disabled={participantCount === 0}
          onClick={(e) => {
            if (participantCount === 0) e.preventDefault();
          }}
        >
          {t("host.exportExcel")}
        </a>
        <Link
          href={`/display/preview/results?prize=${prizeCount}`}
          target="_blank"
          className={actionBtn}
        >
          {t("host.previewResults")}
        </Link>
      </div>
    </div>
  );
}
