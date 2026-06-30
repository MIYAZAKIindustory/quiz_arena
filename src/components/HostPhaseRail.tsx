"use client";

import { useLocale } from "@/components/LocaleProvider";
import {
  buildSessionSteps,
  sessionToStep,
  stepEquals,
  stepIndex,
  type SessionStep,
} from "@/lib/session-steps";
import type { Question, QuizSession } from "@/types";

interface HostPhaseRailProps {
  session: QuizSession | undefined;
  questions: Question[];
  onSelect: (step: SessionStep) => void;
  disabled?: boolean;
}

function stepLabel(
  step: SessionStep,
  t: (key: string) => string
): string {
  switch (step.kind) {
    case "lobby":
      return t("host.stepQr");
    case "sample":
      return t("host.stepSample");
    case "question":
      return `Q${step.index + 1}`;
    case "finished":
      return t("host.stepFinished");
  }
}

export function HostPhaseRail({
  session,
  questions,
  onSelect,
  disabled,
}: HostPhaseRailProps) {
  const { t } = useLocale();
  const steps = buildSessionSteps(questions);
  const current = session ? sessionToStep(session) : null;
  const currentIdx = current ? stepIndex(steps, current) : -1;

  return (
    <div className="w-full">
      <p className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-slate-500">
        {t("host.phaseRailTitle")}
      </p>
      <div className="flex w-full gap-1.5 sm:gap-2">
        {steps.map((step, i) => {
          const isCurrent = current ? stepEquals(step, current) : false;
          const isPast = currentIdx >= 0 && i < currentIdx;

          return (
            <button
              key={`${step.kind}-${step.kind === "question" ? step.index : ""}`}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(step)}
              className={`min-w-0 flex-1 rounded-lg border-2 px-1 py-2.5 text-xs font-bold transition disabled:opacity-50 sm:px-2 sm:text-sm ${
                isCurrent
                  ? "border-amber-500 bg-amber-500 text-slate-950 shadow-md"
                  : isPast
                    ? "border-slate-300 bg-slate-200 text-slate-700 hover:border-amber-400"
                    : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50"
              }`}
              aria-current={isCurrent ? "step" : undefined}
            >
              {stepLabel(step, t)}
            </button>
          );
        })}
      </div>
      {current && (
        <p className="mt-2 text-center text-xs font-medium text-amber-800">
          {t("host.phaseRailCurrent")}: {stepLabel(current, t)}
          {session?.answerRevealed ? ` · ${t("host.answerRevealing")}` : ""}
        </p>
      )}
    </div>
  );
}
