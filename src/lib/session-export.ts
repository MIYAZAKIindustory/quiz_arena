import { formatResponseTimeSeconds } from "@/lib/response-time";
import { calculateRankings } from "@/lib/scoring";
import { repository } from "@/lib/storage/repository";
import type { Question } from "@/types";

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function questionLabel(q: Question, index: number): string {
  return q.isSample ? `Sample${index + 1}` : `Q${index + 1}`;
}

export function buildSessionExportCsv(sessionId: string): string | null {
  const session = repository.getSession(sessionId);
  if (!session) return null;

  const quiz = repository.getQuizForSession(session);
  if (!quiz) return null;

  const participants = repository.getSessionParticipants(sessionId);
  const answers = repository.getSessionAnswers(sessionId);
  const rankings = calculateRankings(participants, quiz.questions, answers);
  const questions = repository.getSortedQuestionsForSession(session);

  const headers = [
    "Rank",
    "Name",
    "Affiliation",
    "Score",
    "TotalTime(sec)",
  ];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const label = questionLabel(q, i);
    headers.push(`${label}_Answer`, `${label}_Correct`, `${label}_Time(sec)`);
  }

  const rows = rankings.map((entry) => {
    const row: (string | number)[] = [
      entry.rank,
      entry.name,
      entry.affiliation,
      entry.score,
      formatResponseTimeSeconds(entry.totalResponseTimeSeconds),
    ];

    for (const q of questions) {
      const answer = answers.find(
        (a) =>
          a.participantId === entry.participantId &&
          a.questionId === q.id &&
          a.sessionId === sessionId
      );
      if (answer) {
        row.push(answer.selected ?? "", answer.isCorrect ? "Y" : "N", answer.responseTimeSeconds);
      } else {
        row.push("", "", "");
      }
    }

    return row;
  });

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];

  return `\uFEFF${lines.join("\r\n")}`;
}
