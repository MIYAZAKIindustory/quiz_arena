import { getQuestionView } from "@/lib/questions";
import type { ParticipantPollState } from "@/types/participant-poll";

export function getParticipantViewFromPoll(poll: ParticipantPollState | null) {
  if (!poll?.currentQuestion) return null;
  return (
    getQuestionView(poll.currentQuestion, poll.participant.languageCode) ??
    getQuestionView(poll.currentQuestion, "ja")
  );
}
