import type { ParticipantPollState } from "@/types/participant-poll";

/** SSE による司会同期（回答中も有効） */
export function shouldParticipantLiveSync(
  poll: ParticipantPollState | null
): boolean {
  if (!poll) return false;
  const { phase } = poll.session;
  if (phase === "finished") return false;
  return true;
}

/**
 * 定期的なフルリロード（SSE 不可時の保険）。
 * 回答フォーム表示中は選択状態を壊さないようオフにする。
 */
export function shouldParticipantPollFallback(
  poll: ParticipantPollState | null
): boolean {
  if (!poll) return false;

  const { session, hasAnsweredCurrent } = poll;

  if (session.phase === "lobby") return true;
  if (session.phase === "finished") return false;

  if (session.phase === "sample" || session.phase === "question") {
    if (session.answerRevealed) return true;
    return hasAnsweredCurrent;
  }

  return false;
}

/** @deprecated use shouldParticipantLiveSync */
export function shouldParticipantAutoRefresh(
  poll: ParticipantPollState | null
): boolean {
  return shouldParticipantLiveSync(poll);
}
