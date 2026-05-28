"use server";

import { redirect } from "next/navigation";
import { repository } from "@/lib/storage/repository";
import { getDefaultUiLocale, parseUiLocale } from "@/lib/ui-locale";

export async function joinParticipantAction(
  sessionId: string,
  formData: FormData
): Promise<void> {
  const ui = parseUiLocale(
    String(formData.get("ui") ?? getDefaultUiLocale())
  );
  const name = String(formData.get("name") ?? "").trim();
  const affiliation = String(formData.get("affiliation") ?? "").trim();
  const languageCode = String(formData.get("languageCode") ?? "ja");

  const errParams = new URLSearchParams({ ui });
  if (name) errParams.set("name", name);
  if (affiliation) errParams.set("affiliation", affiliation);

  if (!name) {
    errParams.set("error", "名前を入力してください");
    redirect(`/join/${sessionId}?${errParams.toString()}`);
  }

  const result = repository.joinSession(sessionId, {
    name,
    affiliation,
    languageCode,
  });

  if (result.error) {
    errParams.set("error", result.error);
    redirect(`/join/${sessionId}?${errParams.toString()}`);
  }

  if (!result.participant) {
    errParams.set("error", "参加に失敗しました");
    redirect(`/join/${sessionId}?${errParams.toString()}`);
  }

  redirect(
    `/participant/${sessionId}/${result.participant.id}?ui=${encodeURIComponent(ui)}`
  );
}
