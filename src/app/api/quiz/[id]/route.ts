import { NextResponse } from "next/server";
import { repository } from "@/lib/storage/repository";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const quiz = repository.getQuiz(id);
  if (!quiz) {
    return NextResponse.json({ error: "クイズが見つかりません" }, { status: 404 });
  }
  return NextResponse.json({ quiz });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const quiz = repository.getQuiz(id);
  if (!quiz) {
    return NextResponse.json({ error: "クイズが見つかりません" }, { status: 404 });
  }
  repository.deleteQuiz(id);
  return NextResponse.json({ ok: true });
}
