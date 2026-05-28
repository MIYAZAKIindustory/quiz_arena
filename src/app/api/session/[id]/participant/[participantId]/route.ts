import { NextResponse } from "next/server";
import { getParticipantPollState } from "@/lib/participant-poll";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

async function pollResponse(
  sessionId: string,
  participantId: string
): Promise<NextResponse> {
  const state = getParticipantPollState(sessionId, participantId);
  if (!state) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(state, { headers: NO_CACHE_HEADERS });
}

export async function GET(
  _request: Request,
  {
    params,
  }: { params: Promise<{ id: string; participantId: string }> }
) {
  const { id: sessionId, participantId } = await params;
  return pollResponse(sessionId, participantId);
}

/** Safari 等が GET をキャッシュする場合があるため POST でも同じデータを返す */
export async function POST(
  _request: Request,
  {
    params,
  }: { params: Promise<{ id: string; participantId: string }> }
) {
  const { id: sessionId, participantId } = await params;
  return pollResponse(sessionId, participantId);
}
