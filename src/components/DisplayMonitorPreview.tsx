"use client";

import { useLocale } from "@/components/LocaleProvider";
import { DisplayMonitorFrame } from "@/components/DisplayMonitorFrame";
import { DisplaySessionContent } from "@/features/display/DisplaySessionContent";
import { useSessionPoll } from "@/hooks/useSessionPoll";

interface DisplayMonitorPreviewProps {
  sessionId: string;
}

export function DisplayMonitorPreview({ sessionId }: DisplayMonitorPreviewProps) {
  const { t } = useLocale();
  const { state } = useSessionPoll(sessionId, 1000);

  const phaseLabel = state?.session
    ? {
        lobby: t("host.phaseLobby"),
        sample: t("host.phaseSample"),
        question: t("host.phaseQuestion"),
        finished: t("host.phaseFinished"),
      }[state.session.phase]
    : "—";

  return (
    <div className="flex h-full min-h-[240px] flex-col bg-slate-900">
      <div className="shrink-0 border-b border-slate-700 px-3 py-2">
        <p className="text-center text-xs font-bold text-amber-400">
          {t("host.monitorPreview")}
        </p>
        <p className="mt-0.5 text-center text-[10px] text-slate-400">{phaseLabel}</p>
      </div>

      <DisplayMonitorFrame className="min-h-0 flex-1">
        <DisplaySessionContent
          sessionId={sessionId}
          state={state}
          large
          compact
        />
      </DisplayMonitorFrame>
    </div>
  );
}
