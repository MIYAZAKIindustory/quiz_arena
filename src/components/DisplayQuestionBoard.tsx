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
    ? "text-[11px] leading-snug font-semibold"
    : large
      ? "text-xl font-bold leading-snug md:text-3xl lg:text-4xl"
      : "text-lg font-bold leading-snug md:text-2xl";

  const choiceTextClass = compact
    ? "text-[10px] leading-tight"
    : large
      ? "text-base font-semibold md:text-xl lg:text-2xl"
      : "text-sm font-semibold md:text-lg";

  const labelBadgeClass = compact
    ? "h-6 w-6 text-xs"
    : large
      ? "h-12 w-12 text-xl md:text-2xl"
      : "h-9 w-9 text-base";

  return (
    <div className={`flex h-full min-h-0 flex-1 flex-col ${compact ? "gap-2" : "gap-4 md:gap-6"}`}>
      {showSampleBadge && sampleBadge && (
        <p
          className={`shrink-0 rounded bg-amber-100 text-center font-medium text-amber-900 ${
            compact ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-sm"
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
          className={`font-black text-emerald-700 ${
            compact ? "text-xs" : "text-2xl md:text-4xl"
          }`}
        >
          {answeredCount}
          <span className={compact ? "text-slate-400" : "text-slate-500"}>
            {" "}
            / {participantCount}
          </span>
        </p>
      </div>

      {/* 上段: 問題文（全幅・各言語） */}
      <div
        className={`w-full shrink-0 rounded-xl border border-slate-200 bg-white/90 ${
          compact ? "space-y-1 p-2" : "space-y-2 p-4 md:space-y-3 md:p-6"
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

      {/* 下段: 4択 2×2（各マスに全言語） */}
      <div
        className={`grid min-h-0 flex-1 grid-cols-2 grid-rows-2 ${
          compact ? "gap-1" : "gap-3 md:gap-4"
        }`}
      >
        {CHOICE_LABELS.map((label) => (
          <div
            key={label}
            className={`flex min-h-0 flex-col rounded-xl border-2 ${choiceCellStyles[label]} ${
              compact ? "gap-1 p-1.5" : "gap-2 p-3 md:p-4"
            }`}
          >
            <span
              className={`flex shrink-0 items-center justify-center rounded-lg bg-amber-500 font-black text-slate-950 ${labelBadgeClass}`}
            >
              {label}
            </span>
            <div className={`flex min-h-0 flex-1 flex-col justify-center ${compact ? "gap-0.5" : "gap-1.5"}`}>
              {displayLangs.map((code) => {
                const view = getQuestionView(question, code);
                const text = view?.[`choice${label}` as keyof typeof view] as string;
                if (!text) return null;
                return (
                  <p key={code} className={choiceTextClass}>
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
