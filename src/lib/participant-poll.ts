import { unstable_noStore } from "next/cache";
import { repository } from "@/lib/storage/repository";
import type { ParticipantPollState } from "@/types/participant-poll";

export type { ParticipantPollState };

export function getParticipantPollState(
  sessionId: string,
  participantId: string
): ParticipantPollState | null {
  unstable_noStore();
  const participant = repository.getParticipant(participantId);
  if (!participant || participant.sessionId !== sessionId) return null;

  const state = repository.getSessionState(sessionId);
  if (!state) return null;

  const hasAnsweredCurrent = state.currentQuestion
    ? repository.hasParticipantAnswered(
        sessionId,
        participantId,
        state.currentQuestion.id
      )
    : false;

  const currentAnswer = state.currentQuestion
    ? repository.getParticipantAnswer(
        sessionId,
        participantId,
        state.currentQuestion.id
      )
    : undefined;

  return {
    session: state.session,
    currentQuestion: state.currentQuestion,
    hasAnsweredCurrent,
    currentAnswerSelected: currentAnswer?.selected ?? null,
    participant: {
      id: participant.id,
      name: participant.name,
      affiliation: participant.affiliation,
      languageCode: participant.languageCode,
    },
  };
}
