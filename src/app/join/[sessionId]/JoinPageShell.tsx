import { JoinForm } from "@/features/join/JoinForm";
import { translate } from "@/i18n/messages";
import { repository } from "@/lib/storage/repository";
import { parseUiLocale } from "@/lib/ui-locale";
import { JoinPageFrame } from "./JoinPageFrame";

interface JoinPageShellProps {
  sessionId: string;
  ui: string | undefined;
  error?: string;
  name?: string;
  affiliation?: string;
}

export function JoinPageShell({
  sessionId,
  ui: uiParam,
  error,
  name,
  affiliation,
}: JoinPageShellProps) {
  const ui = parseUiLocale(uiParam);
  const t = (key: string) => translate(ui, key);
  const state = repository.getSessionState(sessionId);

  return (
    <JoinPageFrame screenTitle={t("join.title")}>
      <JoinForm
        sessionId={sessionId}
        ui={ui}
        error={error}
        preservedName={name ?? ""}
        preservedAffiliation={affiliation ?? ""}
      />
    </JoinPageFrame>
  );
}
