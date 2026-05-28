"use client";

import { useEffect, useMemo, useState } from "react";
import type { RankingEntry } from "@/types";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { formatResponseTimeSeconds } from "@/lib/response-time";

interface ResultsCeremonyProps {
  rankings: RankingEntry[];
  prizeCount: number;
}

export function ResultsCeremony({ rankings, prizeCount }: ResultsCeremonyProps) {
  const { t } = useLocale();
  const [revealedUpTo, setRevealedUpTo] = useState<number | null>(null);
  const [showFirst, setShowFirst] = useState(false);
  const [phase, setPhase] = useState<"idle" | "running" | "first-hidden" | "done">("idle");

  const formatRank = (rank: number) =>
    `${t("results.rankPrefix")}${rank}${t("results.rankSuffix")}`;

  const prizeList = rankings.filter((r) => r.rank <= prizeCount);
  const restList = rankings.filter((r) => r.rank > prizeCount);

  const revealOrder = useMemo(() => {
    const order: number[] = [];
    for (let rank = prizeCount; rank >= 2; rank--) {
      const entry = prizeList.find((r) => r.rank === rank);
      if (entry) order.push(rank);
    }
    return order;
  }, [prizeCount, prizeList]);

  useEffect(() => {
    if (phase !== "running") return;

    let index = 0;
    const delays = revealOrder.map((rank) => {
      const base = 800;
      const extra = (prizeCount - rank) * 400;
      return base + extra;
    });

    const revealNext = () => {
      if (index >= revealOrder.length) {
        setPhase("first-hidden");
        return;
      }
      const rank = revealOrder[index];
      setRevealedUpTo(rank);
      const delay = delays[index] ?? 1000;
      index += 1;
      setTimeout(revealNext, delay);
    };

    const timer = setTimeout(revealNext, 600);
    return () => clearTimeout(timer);
  }, [phase, revealOrder, prizeCount]);

  const startCeremony = () => {
    setRevealedUpTo(null);
    setShowFirst(false);
    setPhase("running");
  };

  const firstPlace = rankings.find((r) => r.rank === 1);

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 py-12">
          <p className="theme-stat-value text-xl md:text-2xl">{t("results.ready")}</p>
          <Button size="xl" onClick={startCeremony}>
            {t("results.start")}
          </Button>
        </div>
      )}

      {(phase === "running" || phase === "first-hidden" || phase === "done") && (
        <div className="space-y-4">
          <h2 className="theme-stat-value text-center text-2xl font-black md:text-4xl">
            🏆 {t("results.ranking")}
          </h2>

          <div className="mx-auto max-w-4xl space-y-3">
            {prizeList
              .filter((r) => r.rank >= 2)
              .map((entry) => {
                const visible =
                  revealedUpTo !== null && entry.rank >= revealedUpTo;
                if (!visible && phase !== "done") {
                  return (
                    <div
                      key={entry.participantId}
                      className="theme-panel theme-muted rounded-xl px-6 py-4 text-center"
                    >
                      {formatRank(entry.rank)}
                      {t("results.rankWait")}
                    </div>
                  );
                }
                return (
                  <div
                    key={entry.participantId}
                    className="theme-panel animate-fade-in rounded-xl border-amber-400 px-6 py-4 md:px-8 md:py-6"
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="theme-stat-value text-3xl font-black md:text-5xl">
                        {formatRank(entry.rank)}
                      </span>
                      <div className="flex-1">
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
              })}
          </div>

          {phase === "first-hidden" && firstPlace && !showFirst && (
            <div className="flex flex-col items-center gap-6 py-8">
              <div className="theme-panel rounded-2xl border-2 border-amber-400 px-12 py-16 text-center shadow-xl">
                <p className="theme-stat-value text-4xl font-black md:text-6xl">
                  {formatRank(1)}
                </p>
                <p className="mt-4 text-6xl md:text-8xl">❓</p>
                <p className="theme-muted mt-4 text-xl">{t("results.revealFirst")}</p>
              </div>
              <Button
                size="xl"
                onClick={() => {
                  setShowFirst(true);
                  setPhase("done");
                }}
              >
                {t("results.revealFirstBtn")}
              </Button>
            </div>
          )}

          {showFirst && firstPlace && (
            <div className="winner-reveal mx-auto max-w-5xl animate-fade-in rounded-3xl border-4 border-amber-500 bg-gradient-to-br from-amber-100 via-white to-amber-50 p-8 text-center shadow-2xl md:p-12">
              <p className="text-2xl font-bold text-amber-800 md:text-3xl">
                🎉 {formatRank(1)} 🎉
              </p>
              <p className="mt-4 text-5xl font-black text-slate-900 md:text-7xl lg:text-8xl">
                {firstPlace.name}
              </p>
              <p className="mt-2 text-xl text-amber-900 md:text-2xl">
                {firstPlace.affiliation || "—"}
              </p>
              <div className="mt-6 flex justify-center gap-8 text-2xl md:text-3xl">
                <span className="font-bold text-amber-700">
                  {t("results.scoreLabel")} {firstPlace.score}
                </span>
                <span className="text-amber-800/80">
                  {t("results.totalLabel")}{" "}
                  {formatResponseTimeSeconds(firstPlace.totalResponseTimeSeconds)}
                  {t("common.seconds")}
                </span>
              </div>
            </div>
          )}

          {restList.length > 0 && (phase === "done" || revealedUpTo !== null) && (
            <div className="mx-auto max-w-4xl">
              <h3 className="theme-muted mb-3 text-lg font-semibold">
                {prizeCount + 1}
                {t("results.belowRank")}
              </h3>
              <div className="grid gap-2 md:grid-cols-2">
                {restList.map((entry) => (
                  <div
                    key={entry.participantId}
                    className="theme-panel flex justify-between rounded-lg px-4 py-2 text-sm md:text-base"
                  >
                    <span>
                      {formatRank(entry.rank)} {entry.name}
                      <span className="theme-muted ml-2">{entry.affiliation}</span>
                    </span>
                    <span className="theme-stat-value">
                      {entry.score}
                      {t("results.points")} /{" "}
                      {formatResponseTimeSeconds(entry.totalResponseTimeSeconds)}
                      {t("common.seconds")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
