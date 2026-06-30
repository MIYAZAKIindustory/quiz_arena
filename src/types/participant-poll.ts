import type { Question, QuizSession } from "@/types";

export interface ParticipantPollState {
  session: QuizSession;
  currentQuestion: Question | null;
  hasAnsweredCurrent: boolean;
  currentAnswerSelected: import("@/types").ChoiceLabel | null;
  participant: {
    id: string;
    name: string;
    affiliation: string;
    languageCode: string;
  };
}
