"use client";

import Script from "next/script";

/** SSE が使えない場合の保険（フルリロード） */
export function ParticipantPollFallback({
  enabled,
  intervalSec = 2,
}: {
  enabled: boolean;
  intervalSec?: number;
}) {
  if (!enabled) return null;

  const ms = Math.max(1000, intervalSec * 1000);

  return (
    <Script
      id="participant-poll-fallback"
      strategy="afterInteractive"
    >{`(function(){var d=${ms};setInterval(function(){location.reload()},d);})();`}</Script>
  );
}
