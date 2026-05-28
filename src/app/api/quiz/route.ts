import { NextResponse } from "next/server";
import { repository } from "@/lib/storage/repository";
import type { Quiz } from "@/types";

export async function GET() {
  return NextResponse.json({ quizzes: repository.getQuizzes() });
}

export async function POST(request: Request) {
  const body = await request.json();
  if (body?.action === "create" && typeof body.title === "string") {
    const quiz = repository.createQuiz(body.title);
    return NextResponse.json({ quiz });
  }
  const { quiz } = body as { quiz: Quiz };
  const saved = repository.saveQuiz(quiz);
  return NextResponse.json({ quiz: saved });
}
