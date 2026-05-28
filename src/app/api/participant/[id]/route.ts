import { NextResponse } from "next/server";
import { repository } from "@/lib/storage/repository";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const participant = repository.getParticipant(id);
  if (!participant) {
    return NextResponse.json({ error: "参加者が見つかりません" }, { status: 404 });
  }
  return NextResponse.json({ participant });
}
