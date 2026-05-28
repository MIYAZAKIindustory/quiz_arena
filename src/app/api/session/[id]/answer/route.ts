import { NextResponse } from "next/server";
import { repository } from "@/lib/storage/repository";
import type { ChoiceLabel } from "@/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const limit =
    repository.getSessionState(id)?.currentQuestion?.timeLimitSeconds ?? 120;
  const raw = Number(body.responseTimeSeconds);
  const responseTimeSeconds = Number.isFinite(raw)
    ? Math.min(Math.round(raw * 100) / 100, limit)
    : 0;

  const result = repository.submitAnswer({
    sessionId: id,
    participantId: body.participantId,
    questionId: body.questionId,
    selected: body.selected as ChoiceLabel,
    responseTimeSeconds,
  });

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ answer: result.answer });
}
