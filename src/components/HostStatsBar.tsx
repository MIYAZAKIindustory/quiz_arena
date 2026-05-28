"use client";

import { useLocale } from "@/components/LocaleProvider";
import { QuizConfigDropdown } from "@/components/QuizConfigDropdown";
import { SessionDropdown } from "@/components/SessionDropdown";
import type { SessionStateResponse } from "@/lib/api-client";

interface HostStatsBarProps {
  sessionId: string;
  state: SessionStateResponse | null;
}

function StatTile({
  label,
  children,
  accent = "default",
}: {
  label: string;
  children: React.ReactNode;
  accent?: "default" | "emerald" | "amber";
}) {
  const accentBorder =
    accent === "emerald"
      ? "border-emerald-400/40"
      : accent === "amber"
        ? "border-amber-400/50"
        : "border-white/10";

  return (
    <div
      className={`flex min-h-[5.5rem] min-w-0 flex-col justify-between rounded-xl border bg-white/5 p-3 backdrop-blur-sm ${accentBorder}`}
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200/90">
        {label}
      </p>
      <div className="min-w-0 text-white">{children}</div>
    </div>
  );
}

export function HostStatsBar({ sessionId, state }: HostStatsBarProps) {
  const { t } = useLocale();

  const phaseLabel = state
    ? {
        lobby: t("host.phaseLobby"),
        sample: t("host.phaseSample"),
        question: t("host.phaseQuestion"),
        finished: t("host.phaseFinished"),
      }[state.session.phase]
    : "—";

  return (
    <section className="host-stats-bar shrink-0 border-b border-slate-700 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-3 py-4 shadow-inner md:px-6">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-1 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <StatTile label={t("host.quizConfig")}>
          <QuizConfigDropdown
            tone="dark"
            currentQuizId={state?.quiz.id}
            currentQuizTitle={state?.quiz.title}
            currentSessionId={sessionId}
          />
        </StatTile>

        <StatTile label={t("host.currentSession")}>
          <SessionDropdown
            tone="dark"
            currentSessionId={sessionId}
            quizId={state?.quiz.id}
            quizTitle={state?.quiz.title}
          />
          <p className="mt-1 truncate text-[10px] text-slate-400">{phaseLabel}</p>
        </StatTile>

        <StatTile label={t("common.participants")} accent="emerald">
          <p className="text-3xl font-black tabular-nums leading-none text-emerald-300">
            {state?.participantCount ?? 0}
            <span className="ml-1 text-sm font-semibold text-slate-400">
              {t("display.people")}
            </span>
          </p>
        </StatTile>

        <StatTile label={t("common.answered")} accent="emerald">
          <p className="text-3xl font-black tabular-nums leading-none">
            <span className="text-emerald-300">{state?.answeredCount ?? 0}</span>
            <span className="text-lg font-bold text-slate-500">
              {" "}
              / {state?.participantCount ?? 0}
            </span>
          </p>
        </StatTile>

      </div>
    </section>
  );
}
