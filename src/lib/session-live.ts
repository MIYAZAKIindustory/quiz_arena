import { repository } from "@/lib/storage/repository";
import type { SessionLivePayload } from "@/lib/session-live-types";

export type { SessionLivePayload } from "@/lib/session-live-types";
export { sessionLiveKey } from "@/lib/session-live-types";

export function getSessionLivePayload(
  sessionId: string
): SessionLivePayload | null {
  const state = repository.getSessionState(sessionId);
  if (!state) return null;
  return {
    phase: state.session.phase,
    questionId: state.currentQuestion?.id ?? null,
    questionStartedAt: state.session.questionStartedAt,
    answerRevealed: !!state.session.answerRevealed,
  };
}
