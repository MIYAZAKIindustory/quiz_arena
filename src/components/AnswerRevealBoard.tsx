"use client";

import { getQuestionView } from "@/lib/questions";
import type { ChoiceLabel, Question } from "@/types";

const CHOICE_LABELS: ChoiceLabel[] = ["A", "B", "C", "D"];

const choiceCellStyles: Record<ChoiceLabel, string> = {
  A: "border-cyan-400/60 bg-cyan-950/30",
  B: "border-emerald-400/60 bg-emerald-950/30",
  C: "border-amber-400/60 bg-amber-950/30",
  D: "border-rose-400/60 bg-rose-950/30",
};

interface AnswerRevealBoardProps {
  question: Question;
  languageCodes: string[];
  correctAnswer: ChoiceLabel;
  participantAnswer?: ChoiceLabel | null;
  correctLabel: string;
  yourAnswerLabel?: string;
  large?: boolean;
  compact?: boolean;
}

export function AnswerRevealBoard({
  question,
  languageCodes,
  correctAnswer,
  participantAnswer,
  correctLabel,
  yourAnswerLabel,
  large = false,
  compact = false,
}: AnswerRevealBoardProps) {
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

  const explanations = languageCodes
    .map((code) => getQuestionView(question, code)?.explanation)
    .filter((text): text is string => !!text);

  return (
    <div
      className={`display-stage flex h-full min-h-0 flex-1 flex-col overflow-hidden ${
        compact ? "gap-1.5 p-1" : "gap-[clamp(0.5rem,1.5vmin,1.5rem)] p-[clamp(0.25rem,1vmin,1rem)]"
      }`}
    >
      <div className="shrink-0 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-4 py-3 text-center">
        <p
          className={`font-black text-emerald-700 ${
            compact
              ? "text-lg"
              : "text-[clamp(1.5rem,5vmin,3rem)]"
          }`}
        >
          {correctLabel}: {correctAnswer}
        </p>
        {participantAnswer != null && yourAnswerLabel && (
          <p
            className={`mt-1 font-bold ${
              participantAnswer === correctAnswer
                ? "text-emerald-600"
                : "text-red-600"
            } ${compact ? "text-sm" : "text-[clamp(0.875rem,2vmin,1.25rem)]"}`}
          >
            {yourAnswerLabel}: {participantAnswer}
          </p>
        )}
      </div>

      <div
        className={`w-full min-h-0 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white/90 ${
          compact
            ? "max-h-[28%] space-y-1 p-2"
            : "max-h-[32vh] space-y-[clamp(0.25rem,0.8vmin,0.75rem)] p-[clamp(0.5rem,1.5vmin,1.5rem)]"
        }`}
      >
        {languageCodes.map((code) => {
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
        {CHOICE_LABELS.map((label) => {
          const isCorrect = label === correctAnswer;
          const isParticipantPick =
            participantAnswer != null && label === participantAnswer;
          return (
            <div
              key={label}
              className={`flex min-h-0 flex-col overflow-hidden rounded-xl border-2 ${choiceCellStyles[label]} ${
                compact
                  ? "gap-1 p-1.5"
                  : "gap-[clamp(0.25rem,0.8vmin,0.5rem)] p-[clamp(0.375rem,1vmin,1rem)]"
              } ${
                isCorrect
                  ? "ring-4 ring-emerald-400 ring-offset-2"
                  : isParticipantPick
                    ? "ring-2 ring-red-400"
                    : ""
              }`}
            >
              <span
                className={`flex shrink-0 items-center justify-center rounded-lg font-black text-slate-950 ${labelBadgeClass} ${
                  isCorrect ? "bg-emerald-500" : "bg-amber-500"
                }`}
              >
                {label}
              </span>
              <div
                className={`flex min-h-0 flex-1 flex-col justify-center overflow-hidden ${
                  compact ? "gap-0.5" : "gap-[clamp(0.125rem,0.5vmin,0.375rem)]"
                }`}
              >
                {languageCodes.map((code) => {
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
          );
        })}
      </div>

      {explanations.length > 0 && (
        <div
          className={`shrink-0 rounded-xl border border-amber-200 bg-amber-50 ${
            compact ? "p-2 text-[10px]" : "p-[clamp(0.5rem,1.5vmin,1rem)] text-sm"
          }`}
        >
          {explanations.map((text, i) => (
            <p key={i} className="leading-relaxed text-amber-900">
              {text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
