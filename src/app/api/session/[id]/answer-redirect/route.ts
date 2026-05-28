import { NextResponse } from "next/server";
import { measureResponseTimeSeconds } from "@/lib/response-time";
import { getBaseUrlFromRequest } from "@/lib/server-base-url";
import { getDefaultUiLocale, parseUiLocale } from "@/lib/ui-locale";
import { repository } from "@/lib/storage/repository";
import type { ChoiceLabel } from "@/types";

const CHOICES: ChoiceLabel[] = ["A", "B", "C", "D"];

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const origin = getBaseUrlFromRequest(request);
  const formData = await request.formData();
  const ui = parseUiLocale(
    String(formData.get("ui") ?? getDefaultUiLocale())
  );
  const participantId = String(formData.get("participantId") ?? "");
  const questionId = String(formData.get("questionId") ?? "");
  const selected = String(formData.get("selected") ?? "") as ChoiceLabel;

  const base = `${origin}/participant/${sessionId}/${participantId}?ui=${encodeURIComponent(ui)}`;

  if (!participantId || !questionId || !CHOICES.includes(selected)) {
    const url = `${base}&error=${encodeURIComponent("選択肢を選んでください")}`;
    return NextResponse.redirect(url, 303);
  }

  const session = repository.getSession(sessionId);
  const state = repository.getSessionState(sessionId);
  const question = state?.currentQuestion;
  const timeLimit = question?.timeLimitSeconds ?? 120;

  const shownAtMs = Number(String(formData.get("questionShownAtMs") ?? ""));
  let responseTimeSeconds = 0;

  if (Number.isFinite(shownAtMs) && shownAtMs > 0) {
    responseTimeSeconds = measureResponseTimeSeconds(shownAtMs, timeLimit);
  } else if (session?.questionStartedAt) {
    responseTimeSeconds = measureResponseTimeSeconds(
      new Date(session.questionStartedAt).getTime(),
      timeLimit
    );
  }

  const result = repository.submitAnswer({
    sessionId,
    participantId,
    questionId,
    selected,
    responseTimeSeconds,
  });

  if (result.error) {
    const url = `${base}&error=${encodeURIComponent(result.error)}`;
    return NextResponse.redirect(url, 303);
  }

  return NextResponse.redirect(base, 303);
}
