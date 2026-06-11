"use client";

import { CountdownTimer } from "@/components/CountdownTimer";
import { getQuestionView } from "@/lib/questions";
import type { Question } from "@/types";
import type { ChoiceLabel } from "@/types";

const CHOICE_LABELS: ChoiceLabel[] = ["A", "B", "C", "D"];

const choiceCellStyles: Record<ChoiceLabel, string> = {
  A: "border-cyan-400/60 bg-cyan-950/30",
  B: "border-emerald-400/60 bg-emerald-950/30",
  C: "border-amber-400/60 bg-amber-950/30",
  D: "border-rose-400/60 bg-rose-950/30",
};

interface DisplayQuestionBoardProps {
  question: Question;
  displayLangs: string[];
  questionStartedAt: string | null;
  answeredCount: number;
  participantCount: number;
  active?: boolean;
  large?: boolean;
  compact?: boolean;
  showSampleBadge?: boolean;
  sampleBadge?: string;
}

export function DisplayQuestionBoard({
  question,
  displayLangs,
  questionStartedAt,
  answeredCount,
  participantCount,
  active = true,
  large = false,
  compact = false,
  showSampleBadge,
  sampleBadge,
}: DisplayQuestionBoardProps) {
  const limitSeconds =
    getQuestionView(question, displayLangs[0] ?? "ja")?.timeLimitSeconds ?? 30;

  const questionTextClass = compact
    ? "text-[clamp(0.625rem,1.8vmin,0.75rem)] leading-snug font-semibold"
    : large
      ? "text-[clamp(1rem,2.8vmin,2.25rem)] font-bold leading-snug"
      : "text-[clamp(0.875rem,2.2vmin,1.5rem)] font-bold leading-snug";

  const choiceTextClass = compact
    ? "text-[clamp(0.5625rem,1.5vmin,0.6875rem)] leading-tight"
    : large
      ? "text-[clamp(0.75rem,2vmin,1.5rem)] font-semibold leading-snug"
      : "text-[clamp(0.6875rem,1.8vmin,1.125rem)] font-semibold leading-snug";

  const labelBadgeClass = compact
    ? "h-6 w-6 text-xs"
    : large
      ? "h-[clamp(2rem,5vmin,3rem)] w-[clamp(2rem,5vmin,3rem)] text-[clamp(0.875rem,2vmin,1.25rem)]"
      : "h-[clamp(1.75rem,4vmin,2.25rem)] w-[clamp(1.75rem,4vmin,2.25rem)] text-[clamp(0.75rem,1.6vmin,1rem)]";

  return (
    <div
      className={`display-stage flex h-full min-h-0 flex-1 flex-col overflow-hidden ${
        compact ? "gap-1.5 p-1" : "gap-[clamp(0.5rem,1.5vmin,1.5rem)] p-[clamp(0.25rem,1vmin,1rem)]"
      }`}
    >
      {showSampleBadge && sampleBadge && (
        <p
          className={`shrink-0 rounded bg-amber-100 text-center font-medium text-amber-900 ${
            compact
              ? "px-2 py-0.5 text-[10px]"
              : "px-3 py-1 text-[clamp(0.625rem,1.4vmin,0.875rem)]"
          }`}
        >
          {sampleBadge}
        </p>
      )}

      <div
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2 ${
          compact ? "text-[10px]" : ""
        }`}
      >
        <CountdownTimer
          startedAt={questionStartedAt}
          limitSeconds={limitSeconds}
          active={active}
          large={large && !compact}
        />
        <p
          className={`font-black tabular-nums text-emerald-700 ${
            compact
              ? "text-xs"
              : "text-[clamp(1.25rem,4vmin,2.5rem)]"
          }`}
        >
          {answeredCount}
          <span className="text-slate-500">
            {" "}
            / {participantCount}
          </span>
        </p>
      </div>

      <div
        className={`w-full min-h-0 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white/90 ${
          compact
            ? "max-h-[28%] space-y-1 p-2"
            : "max-h-[32vh] space-y-[clamp(0.25rem,0.8vmin,0.75rem)] p-[clamp(0.5rem,1.5vmin,1.5rem)]"
        }`}
      >
        {displayLangs.map((code) => {
          const view = getQuestionView(question, code);
          if (!view?.text) return null;
          return (
            <p key={code} className={questionTextClass}>
              {view.text}
            </p>
          );
        })}
      </div>

      <div
        className={`grid min-h-0 flex-1 grid-cols-2 grid-rows-2 ${
          compact ? "gap-1" : "gap-[clamp(0.375rem,1vmin,1rem)]"
        }`}
      >
        {CHOICE_LABELS.map((label) => (
          <div
            key={label}
            className={`flex min-h-0 flex-col overflow-hidden rounded-xl border-2 ${choiceCellStyles[label]} ${
              compact
                ? "gap-1 p-1.5"
                : "gap-[clamp(0.25rem,0.8vmin,0.5rem)] p-[clamp(0.375rem,1vmin,1rem)]"
            }`}
          >
            <span
              className={`flex shrink-0 items-center justify-center rounded-lg bg-amber-500 font-black text-slate-950 ${labelBadgeClass}`}
            >
              {label}
            </span>
            <div
              className={`flex min-h-0 flex-1 flex-col justify-center overflow-hidden ${
                compact ? "gap-0.5" : "gap-[clamp(0.125rem,0.5vmin,0.375rem)]"
              }`}
            >
              {displayLangs.map((code) => {
                const view = getQuestionView(question, code);
                const text = view?.[`choice${label}` as keyof typeof view] as string;
                if (!text) return null;
                return (
                  <p key={code} className={`${choiceTextClass} line-clamp-3`}>
                    {text}
                  </p>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
