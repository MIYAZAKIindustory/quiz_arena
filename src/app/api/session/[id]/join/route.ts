import { NextResponse } from "next/server";
import { repository } from "@/lib/storage/repository";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const result = repository.joinSession(id, {
    name: body.name,
    affiliation: body.affiliation,
    languageCode: body.languageCode,
  });

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ participant: result.participant });
}
