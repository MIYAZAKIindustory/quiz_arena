import type { SessionPhase } from "@/types";

export interface SessionLivePayload {
  phase: SessionPhase;
  questionId: string | null;
  questionStartedAt: string | null;
}

export function sessionLiveKey(payload: SessionLivePayload): string {
  return `${payload.phase}|${payload.questionId ?? ""}|${payload.questionStartedAt ?? ""}`;
}
