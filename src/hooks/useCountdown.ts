"use client";

import { useEffect, useState } from "react";

export function useCountdown(
  startedAt: string | null,
  limitSeconds: number,
  active: boolean
) {
  const [remaining, setRemaining] = useState(limitSeconds);

  useEffect(() => {
    if (!active || !startedAt) {
      setRemaining(limitSeconds);
      return;
    }

    const tick = () => {
      const elapsed = Math.floor(
        (Date.now() - new Date(startedAt).getTime()) / 1000
      );
      setRemaining(Math.max(0, limitSeconds - elapsed));
    };

    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [startedAt, limitSeconds, active]);

  return remaining;
}
