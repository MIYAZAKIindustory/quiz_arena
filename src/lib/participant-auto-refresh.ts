import type { ParticipantPollState } from "@/types/participant-poll";

/** JavaScript が動かなくてもサーバー HTML の再取得で司会と同期する */
export function shouldParticipantAutoRefresh(
  poll: ParticipantPollState | null
): boolean {
  if (!poll) return false;

  const { session, currentQuestion, hasAnsweredCurrent } = poll;

  if (session.phase === "lobby") return true;
  if (session.phase === "finished") return false;

  if (session.phase === "sample" || session.phase === "question") {
    if (!currentQuestion) return true;
    if (hasAnsweredCurrent) return true;
    return false;
  }

  return false;
}
