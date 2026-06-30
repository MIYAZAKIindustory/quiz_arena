import { NextResponse } from "next/server";
import type { SessionStep } from "@/lib/session-steps";
import { repository } from "@/lib/storage/repository";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { action, step, enabled } = body as {
    action: string;
    step?: SessionStep;
    enabled?: boolean;
  };

  let session = null;
  if (action === "start") {
    session = repository.startQuiz(id);
  } else if (action === "next") {
    session = repository.advanceSession(id);
  } else if (action === "previous") {
    session = repository.retreatSession(id);
  } else if (action === "goto" && step) {
    session = repository.goToStep(id, step);
  } else if (action === "setRevealMode" && typeof enabled === "boolean") {
    session = repository.setRevealAnswerMode(id, enabled);
  } else {
    return NextResponse.json({ error: "不明な操作です" }, { status: 400 });
  }

  if (!session) {
    return NextResponse.json({ error: "セッションが見つかりません" }, { status: 404 });
  }

  return NextResponse.json({ session }, {
    headers: { "Cache-Control": "no-store" },
  });
}
