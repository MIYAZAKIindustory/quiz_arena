import type { Question, QuizSession } from "@/types";

export interface ParticipantPollState {
  session: QuizSession;
  currentQuestion: Question | null;
  hasAnsweredCurrent: boolean;
  participant: {
    id: string;
    name: string;
    affiliation: string;
    languageCode: string;
  };
}
