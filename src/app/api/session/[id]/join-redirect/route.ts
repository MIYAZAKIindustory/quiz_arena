import { NextResponse } from "next/server";
import { getBaseUrlFromRequest } from "@/lib/server-base-url";
import { getDefaultUiLocale, parseUiLocale } from "@/lib/ui-locale";
import { repository } from "@/lib/storage/repository";

function joinErrorUrl(
  origin: string,
  sessionId: string,
  ui: string,
  message: string,
  name: string,
  affiliation: string
): string {
  const params = new URLSearchParams({ ui, error: message });
  if (name) params.set("name", name);
  if (affiliation) params.set("affiliation", affiliation);
  return `${origin}/join/${sessionId}?${params.toString()}`;
}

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

  const name = String(formData.get("name") ?? "").trim();
  const affiliation = String(formData.get("affiliation") ?? "").trim();
  const languageCode = String(formData.get("languageCode") ?? "ja");

  if (!name) {
    return NextResponse.redirect(
      joinErrorUrl(origin, sessionId, ui, "名前を入力してください", name, affiliation),
      303
    );
  }

  const result = repository.joinSession(sessionId, {
    name,
    affiliation,
    languageCode,
  });

  if (result.error) {
    return NextResponse.redirect(
      joinErrorUrl(origin, sessionId, ui, result.error, name, affiliation),
      303
    );
  }
  if (!result.participant) {
    return NextResponse.redirect(
      joinErrorUrl(origin, sessionId, ui, "参加に失敗しました", name, affiliation),
      303
    );
  }

  const success = `${origin}/participant/${sessionId}/${result.participant.id}?ui=${encodeURIComponent(ui)}`;
  return NextResponse.redirect(success, 303);
}
