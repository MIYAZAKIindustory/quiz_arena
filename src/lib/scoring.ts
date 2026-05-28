import type {
  Answer,
  Participant,
  Question,
  RankingEntry,
} from "@/types";

export function calculateRankings(
  participants: Participant[],
  questions: Question[],
  answers: Answer[]
): RankingEntry[] {
  const regularQuestions = questions.filter((q) => !q.isSample);

  const stats = participants.map((p) => {
    let score = 0;
    let totalResponseTimeSeconds = 0;

    for (const question of regularQuestions) {
      const answer = answers.find(
        (a) =>
          a.participantId === p.id &&
          a.questionId === question.id &&
          a.sessionId === p.sessionId
      );

      if (answer) {
        totalResponseTimeSeconds += answer.responseTimeSeconds;
        if (answer.isCorrect) score += 1;
      } else {
        totalResponseTimeSeconds += question.timeLimitSeconds;
      }
    }

    return {
      participantId: p.id,
      name: p.name,
      affiliation: p.affiliation,
      score,
      totalResponseTimeSeconds,
    };
  });

  stats.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.totalResponseTimeSeconds - b.totalResponseTimeSeconds;
  });

  return stats.map((s, i) => ({
    rank: i + 1,
    ...s,
  }));
}
