"use client";

import { useLocale } from "@/components/LocaleProvider";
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
  const { t } = useLocale();
  const remaining = useCountdown(startedAt, limitSeconds, active);
  const urgent = remaining <= 10;
  const unit = t("common.seconds");

  return (
    <div
      className={`font-mono font-black tabular-nums ${
        large
          ? `text-[clamp(2.5rem,10vmin,8rem)] ${urgent ? "animate-pulse text-red-500" : "theme-stat-value"}`
          : `text-[clamp(1.75rem,6vmin,2.5rem)] ${urgent ? "text-red-500" : "theme-stat-value"}`
      }`}
    >
      {remaining}
      <span
        className={`theme-muted ${
          large
            ? "text-[clamp(1.25rem,4vmin,3rem)]"
            : "text-[clamp(1rem,2.5vmin,1.25rem)]"
        }`}
      >
        {unit}
      </span>
    </div>
  );
}
