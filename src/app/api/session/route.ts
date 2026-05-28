import { NextResponse } from "next/server";
import { normalizeQuiz } from "@/lib/quiz-normalize";
import { repository } from "@/lib/storage/repository";
import type { Quiz } from "@/types";

export async function GET() {
  return NextResponse.json(
    { sessions: repository.listSessions() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const body = await request.json();
  const quizId = String(body.quizId ?? "");
  const quizPayload = body.quiz as Quiz | undefined;

  if (quizPayload?.id) {
    repository.saveQuiz(
      normalizeQuiz(quizPayload, repository.getLanguages())
    );
  }

  let quiz = repository.getQuiz(quizId);
  if (!quiz && quizPayload) {
    repository.saveQuiz(
      normalizeQuiz(quizPayload, repository.getLanguages())
    );
    quiz = repository.getQuiz(quizId);
  }
  if (!quiz) {
    return NextResponse.json(
      {
        error:
          "クイズが見つかりません。編集画面から開催するか、JSON をインポートしてください。",
      },
      { status: 404 }
    );
  }
  const session = repository.createSession(quiz.id, quiz);
  return NextResponse.json({ session });
}
