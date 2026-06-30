"use client";

import { useEffect, useMemo, useState } from "react";
import type { RankingEntry } from "@/types";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { formatResponseTimeSeconds } from "@/lib/response-time";

interface ResultsCeremonyProps {
  rankings: RankingEntry[];
  prizeCount: number;
  /** メインモニター向け（大きめ・終了後スクロール） */
  monitor?: boolean;
}

type CeremonyPhase =
  | "idle"
  | "rest"
  | "mid"
  | "podium-3"
  | "podium-2"
  | "podium-1-wait"
  | "done";

function splitRankings(rankings: RankingEntry[], prizeCount: number) {
  const restList = rankings.filter((r) => r.rank > prizeCount);
  const midList = rankings.filter((r) => r.rank >= 4 && r.rank <= prizeCount);
  const third = rankings.find((r) => r.rank === 3);
  const second = rankings.find((r) => r.rank === 2);
  const first = rankings.find((r) => r.rank === 1);
  return { restList, midList, third, second, first };
}

export function ResultsCeremony({
  rankings,
  prizeCount,
  monitor = false,
}: ResultsCeremonyProps) {
  const { t } = useLocale();
  const [phase, setPhase] = useState<CeremonyPhase>("idle");
  const [showFirst, setShowFirst] = useState(false);

  const { restList, midList, third, second, first } = useMemo(
    () => splitRankings(rankings, prizeCount),
    [rankings, prizeCount]
  );

  const formatRank = (rank: number) =>
    `${t("results.rankPrefix")}${rank}${t("results.rankSuffix")}`;

  const phaseRank = (p: CeremonyPhase): number => {
    const order: CeremonyPhase[] = [
      "idle",
      "rest",
      "mid",
      "podium-3",
      "podium-2",
      "podium-1-wait",
      "done",
    ];
    return order.indexOf(p);
  };

  const atLeast = (target: CeremonyPhase) =>
    phaseRank(phase) >= phaseRank(target);

  useEffect(() => {
    if (phase === "idle" || phase === "podium-1-wait" || phase === "done") return;

    const timers: ReturnType<typeof setTimeout>[] = [];

    if (phase === "rest") {
      if (midList.length > 0) {
        timers.push(setTimeout(() => setPhase("mid"), restList.length > 0 ? 1200 : 400));
      } else if (third) {
        timers.push(setTimeout(() => setPhase("podium-3"), restList.length > 0 ? 1200 : 400));
      } else if (second) {
        timers.push(setTimeout(() => setPhase("podium-2"), restList.length > 0 ? 1200 : 400));
      } else if (first) {
        timers.push(setTimeout(() => setPhase("podium-1-wait"), restList.length > 0 ? 1200 : 400));
      } else {
        timers.push(setTimeout(() => setPhase("done"), 600));
      }
    }

    if (phase === "mid") {
      if (third) {
        timers.push(setTimeout(() => setPhase("podium-3"), 1500));
      } else if (second) {
        timers.push(setTimeout(() => setPhase("podium-2"), 1500));
      } else if (first) {
        timers.push(setTimeout(() => setPhase("podium-1-wait"), 1500));
      } else {
        timers.push(setTimeout(() => setPhase("done"), 600));
      }
    }

    if (phase === "podium-3") {
      timers.push(
        setTimeout(
          () => setPhase(second ? "podium-2" : first ? "podium-1-wait" : "done"),
          1800
        )
      );
    }

    if (phase === "podium-2") {
      timers.push(setTimeout(() => setPhase(first ? "podium-1-wait" : "done"), 1800));
    }

    return () => timers.forEach(clearTimeout);
  }, [phase, restList.length, midList.length, third, second, first]);

  const startCeremony = () => {
    setShowFirst(false);
    if (restList.length > 0) {
      setPhase("rest");
    } else if (midList.length > 0) {
      setPhase("mid");
    } else if (third) {
      setPhase("podium-3");
    } else if (second) {
      setPhase("podium-2");
    } else if (first) {
      setPhase("podium-1-wait");
    } else {
      setPhase("done");
    }
  };

  const revealFirst = () => {
    setShowFirst(true);
    setPhase("done");
  };

  const renderCompactRow = (entry: RankingEntry, emphasis = false) => (
    <div
      key={entry.participantId}
      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
        emphasis
          ? "border-amber-300 bg-amber-50/80 text-base md:text-lg"
          : "theme-panel border-slate-200 text-sm md:text-base"
      }`}
    >
      <span className="min-w-0 truncate">
        <span className="font-bold">{formatRank(entry.rank)}</span> {entry.name}
        {entry.affiliation && (
          <span className="theme-muted ml-1 text-xs md:text-sm">
            {entry.affiliation}
          </span>
        )}
      </span>
      <span className="shrink-0 font-mono tabular-nums">
        {entry.score}
        {t("results.points")} / {formatResponseTimeSeconds(entry.totalResponseTimeSeconds)}
        {t("common.seconds")}
      </span>
    </div>
  );

  const renderPodiumCard = (entry: RankingEntry) => (
    <div
      key={entry.participantId}
      className="theme-panel animate-fade-in rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-white to-amber-50 px-6 py-5 shadow-lg md:px-8 md:py-6"
    >
      <div className="flex flex-wrap items-center gap-4">
        <span
          className={`theme-stat-value font-black ${
            monitor ? "text-3xl md:text-5xl" : "text-2xl md:text-4xl"
          }`}
        >
          {formatRank(entry.rank)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold md:text-3xl">{entry.name}</p>
          <p className="theme-muted md:text-lg">{entry.affiliation || "—"}</p>
        </div>
        <div className="text-right">
          <p className="theme-stat-value text-lg font-bold md:text-2xl">
            {t("results.scoreLabel")} {entry.score}
          </p>
          <p className="theme-muted text-sm md:text-base">
            {t("results.totalLabel")}{" "}
            {formatResponseTimeSeconds(entry.totalResponseTimeSeconds)}
            {t("common.seconds")}
          </p>
        </div>
      </div>
    </div>
  );

  const scrollable = phase === "done" || (monitor && phase !== "idle");

  return (
    <div
      className={`flex flex-1 flex-col ${
        scrollable ? "min-h-0 overflow-y-auto" : ""
      } ${monitor ? "p-3 md:p-6" : "gap-6 p-4 md:p-8"}`}
    >
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 py-12">
          <p className="theme-stat-value text-xl md:text-2xl">{t("results.ready")}</p>
          <Button size="xl" onClick={startCeremony}>
            {t("results.start")}
          </Button>
        </div>
      )}

      {phase !== "idle" && (
        <div className={`mx-auto w-full space-y-5 ${monitor ? "max-w-6xl" : "max-w-4xl"}`}>
          <h2
            className={`theme-stat-value text-center font-black ${
              monitor ? "text-3xl md:text-5xl" : "text-2xl md:text-4xl"
            }`}
          >
            🏆 {t("results.ranking")}
          </h2>

          {restList.length > 0 && atLeast("rest") && (
            <section className="animate-fade-in space-y-2">
              <h3 className="theme-muted text-sm font-semibold md:text-base">
                {prizeCount + 1}
                {t("results.belowRank")}
              </h3>
              <div
                className={`grid gap-1.5 ${
                  monitor ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"
                }`}
              >
                {restList.map((entry) => renderCompactRow(entry, false))}
              </div>
            </section>
          )}

          {midList.length > 0 && atLeast("mid") && (
            <section className="animate-fade-in space-y-2">
              <h3 className="text-base font-bold text-amber-800 md:text-lg">
                {formatRank(4)} – {formatRank(prizeCount)}
              </h3>
              <div className="grid gap-2 md:grid-cols-2">
                {midList.map((entry) => renderCompactRow(entry, true))}
              </div>
            </section>
          )}

          {third && atLeast("podium-3") && renderPodiumCard(third)}
          {second && atLeast("podium-2") && renderPodiumCard(second)}

          {phase === "podium-1-wait" && first && !showFirst && (
            <div className="flex flex-col items-center gap-6 py-6">
              <div className="theme-panel w-full max-w-3xl rounded-2xl border-2 border-amber-400 px-8 py-12 text-center shadow-xl md:px-12 md:py-16">
                <p className="theme-stat-value text-4xl font-black md:text-6xl">
                  {formatRank(1)}
                </p>
                <p className="mt-4 text-6xl md:text-8xl">❓</p>
                <p className="theme-muted mt-4 text-xl">{t("results.revealFirst")}</p>
              </div>
              <Button size="xl" onClick={revealFirst}>
                {t("results.revealFirstBtn")}
              </Button>
            </div>
          )}

          {showFirst && first && (
            <div
              className={`winner-reveal animate-fade-in rounded-3xl border-4 border-amber-500 bg-gradient-to-br from-amber-100 via-white to-amber-50 text-center shadow-2xl ${
                monitor ? "p-8 md:p-14" : "p-8 md:p-12"
              }`}
            >
              <p className="text-2xl font-bold text-amber-800 md:text-3xl">
                🎉 {formatRank(1)} 🎉
              </p>
              <p
                className={`mt-4 font-black text-slate-900 ${
                  monitor ? "text-5xl md:text-7xl lg:text-8xl" : "text-5xl md:text-7xl"
                }`}
              >
                {first.name}
              </p>
              <p className="mt-2 text-xl text-amber-900 md:text-2xl">
                {first.affiliation || "—"}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-6 text-xl md:text-3xl">
                <span className="font-bold text-amber-700">
                  {t("results.scoreLabel")} {first.score}
                </span>
                <span className="text-amber-800/80">
                  {t("results.totalLabel")}{" "}
                  {formatResponseTimeSeconds(first.totalResponseTimeSeconds)}
                  {t("common.seconds")}
                </span>
              </div>
            </div>
          )}

          {phase === "done" && (
            <p className="theme-muted animate-fade-in pt-2 text-center text-sm">
              {t("results.scrollHint")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
