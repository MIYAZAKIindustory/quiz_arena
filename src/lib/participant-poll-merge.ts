import type { ParticipantPollState } from "@/types/participant-poll";
import type { SessionPhase } from "@/types";

const PHASE_RANK: Record<SessionPhase, number> = {
  lobby: 0,
  sample: 1,
  question: 2,
  finished: 3,
};

/** 司会進行が進んでいる方の状態を採用する */
export function pickNewerParticipantPoll(
  current: ParticipantPollState | null,
  incoming: ParticipantPollState | null
): ParticipantPollState | null {
  if (!current) return incoming;
  if (!incoming) return current;

  const curRank = PHASE_RANK[current.session.phase];
  const incRank = PHASE_RANK[incoming.session.phase];
  if (incRank !== curRank) {
    return incRank > curRank ? incoming : current;
  }

  if (
    incoming.session.currentQuestionIndex !==
    current.session.currentQuestionIndex
  ) {
    return incoming.session.currentQuestionIndex >
      current.session.currentQuestionIndex
      ? incoming
      : current;
  }

  const curQ = current.currentQuestion?.id ?? "";
  const incQ = incoming.currentQuestion?.id ?? "";
  if (incQ && incQ !== curQ) return incoming;
  if (curQ && !incQ) return current;

  if (
    incoming.session.answerRevealed !== current.session.answerRevealed
  ) {
    return incoming;
  }

  if (incoming.hasAnsweredCurrent !== current.hasAnsweredCurrent) {
    return incoming.hasAnsweredCurrent ? incoming : current;
  }

  const curStarted = current.session.questionStartedAt ?? "";
  const incStarted = incoming.session.questionStartedAt ?? "";
  if (incStarted > curStarted) return incoming;

  return incoming;
}
