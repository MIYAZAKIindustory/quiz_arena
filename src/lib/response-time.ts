/** 回答時間（秒）を小数点第2位まで */
export function measureResponseTimeSeconds(
  startMs: number,
  limitSeconds: number
): number {
  const elapsed = Math.max(0, (Date.now() - startMs) / 1000);
  const capped = Math.min(elapsed, limitSeconds);
  return Math.round(capped * 100) / 100;
}

export function formatResponseTimeSeconds(seconds: number): string {
  return seconds.toFixed(2);
}
