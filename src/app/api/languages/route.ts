import { NextResponse } from "next/server";
import { MAX_QUIZ_LANGUAGES } from "@/config/languageConfig";
import { repository } from "@/lib/storage/repository";
import type { Language } from "@/types";

export async function GET() {
  return NextResponse.json({ languages: repository.getLanguages() });
}

export async function PUT(request: Request) {
  const { languages } = (await request.json()) as { languages: Language[] };
  if (languages.length > MAX_QUIZ_LANGUAGES) {
    return NextResponse.json(
      { error: `言語は最大${MAX_QUIZ_LANGUAGES}件までです` },
      { status: 400 }
    );
  }
  const saved = repository.saveLanguages(languages);
  return NextResponse.json({ languages: saved });
}
