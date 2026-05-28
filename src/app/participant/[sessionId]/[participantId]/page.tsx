import { redirect } from "next/navigation";
import { ParticipantPageShell } from "./ParticipantPageShell";
import { repository } from "@/lib/storage/repository";
import { parseUiLocale } from "@/lib/ui-locale";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function ParticipantPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string; participantId: string }>;
  searchParams: Promise<{ ui?: string; lang?: string; error?: string }>;
}) {
  const { sessionId, participantId } = await params;
  const sp = await searchParams;
  const ui = parseUiLocale(sp.ui);

  if (sp.lang) {
    repository.setParticipantLanguage(participantId, sessionId, sp.lang);
    redirect(
      `/participant/${sessionId}/${participantId}?ui=${encodeURIComponent(ui)}`
    );
  }

  return await ParticipantPageShell({
    sessionId,
    participantId,
    ui,
    error: sp.error,
  });
}
