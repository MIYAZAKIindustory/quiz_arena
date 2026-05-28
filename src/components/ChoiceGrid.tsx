"use client";

import type { ChoiceLabel } from "@/types";

interface ChoiceGridProps {
  choices: { label: ChoiceLabel; text: string }[];
  selected: ChoiceLabel | null;
  onSelect: (label: ChoiceLabel) => void;
  disabled?: boolean;
  large?: boolean;
}

const labelColors: Record<ChoiceLabel, string> = {
  A: "border-cyan-400/50 bg-cyan-950/40",
  B: "border-emerald-400/50 bg-emerald-950/40",
  C: "border-amber-400/50 bg-amber-950/40",
  D: "border-rose-400/50 bg-rose-950/40",
};

export function ChoiceGrid({
  choices,
  selected,
  onSelect,
  disabled = false,
  large = false,
}: ChoiceGridProps) {
  return (
    <div
      className={`grid gap-3 ${large ? "grid-cols-1 md:grid-cols-2 gap-4 md:gap-6" : "grid-cols-1"}`}
    >
      {choices.map(({ label, text }) => (
        <button
          key={label}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(label)}
          className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition ${
            labelColors[label]
          } ${
            selected === label
              ? "ring-2 ring-amber-500 ring-offset-2 ring-offset-[var(--main-bg)]"
              : "hover:brightness-125"
          } ${large ? "p-6 md:p-8" : ""} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500 font-black text-slate-950 ${
              large ? "h-14 w-14 text-2xl md:text-3xl" : "text-lg"
            }`}
          >
            {label}
          </span>
          <span
            className={`flex-1 font-semibold ${
              large ? "text-xl md:text-3xl lg:text-4xl leading-snug" : "text-base"
            }`}
          >
            {text || "—"}
          </span>
        </button>
      ))}
    </div>
  );
}
