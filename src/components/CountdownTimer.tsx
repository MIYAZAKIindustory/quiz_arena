"use client";

import { useCountdown } from "@/hooks/useCountdown";

interface CountdownTimerProps {
  startedAt: string | null;
  limitSeconds: number;
  active: boolean;
  large?: boolean;
}

export function CountdownTimer({
  startedAt,
  limitSeconds,
  active,
  large = false,
}: CountdownTimerProps) {
  const remaining = useCountdown(startedAt, limitSeconds, active);
  const urgent = remaining <= 10;

  return (
    <div
      className={`font-mono font-black tabular-nums ${
        large
          ? `text-6xl md:text-8xl lg:text-9xl ${urgent ? "animate-pulse text-red-500" : "theme-stat-value"}`
          : `text-4xl ${urgent ? "text-red-500" : "theme-stat-value"}`
      }`}
    >
      {remaining}
      <span
        className={`theme-muted ${large ? "text-3xl md:text-5xl" : "text-xl"}`}
      >
        秒
      </span>
    </div>
  );
}
