"use client";

import { use, useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { PageLayout } from "@/components/PageLayout";
import { DisplayMonitorPreview } from "@/components/DisplayMonitorPreview";
import { HostControlBar } from "@/components/HostControlBar";
import { HostPhaseRail } from "@/components/HostPhaseRail";
import { HostStatsBar } from "@/components/HostStatsBar";
import { useLocale } from "@/components/LocaleProvider";
import { useSessionPoll } from "@/hooks/useSessionPoll";
import { api } from "@/lib/api-client";
import type { SessionStep } from "@/lib/session-steps";
import { OnlineAccessBanner } from "@/components/OnlineAccessBanner";
import { buildJoinUrl, resolvePublicOrigin } from "@/lib/public-origin";

export default function HostControlPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { t, locale } = useLocale();
  const { state, refresh } = useSessionPoll(sessionId);
  const [showQr, setShowQr] = useState(false);
  const [joinUrl, setJoinUrl] = useState("");
  const [qrWarning, setQrWarning] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    resolvePublicOrigin().then(({ origin, warning, internetReady }) => {
      setJoinUrl(buildJoinUrl(origin, sessionId, locale));
      setQrWarning(
        warning ??
          (internetReady === false || origin.includes("localhost")
            ? "not_ready"
            : null)
      );
    });
  }, [sessionId, locale]);

  const runControl = useCallback(
    async (fn: () => Promise<unknown>) => {
      setBusy(true);
      try {
        await fn();
        refresh();
      } finally {
        setBusy(false);
      }
    },
    [refresh]
  );

  const handleStart = () =>
    runControl(() => api.sessionControl(sessionId, "start"));

  const handleNext = () =>
    runControl(() => api.sessionControl(sessionId, "next"));

  const handlePrevious = () =>
    runControl(() => api.sessionControl(sessionId, "previous"));

  const handleGoto = (step: SessionStep) =>
    runControl(() => api.sessionControl(sessionId, "goto", { step }));

  const handleToggleRevealMode = () => {
    const enabled = !(state?.session?.revealAnswerAfterQuestion ?? false);
    runControl(() =>
      api.sessionControl(sessionId, "setRevealMode", { enabled })
    );
  };

  const questions = state?.questions ?? [];

  return (
    <PageLayout screenTitle={t("host.controlTitle")} mainClassName="!p-0 !bg-slate-100">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-slate-200 bg-white px-3 py-2 md:px-4">
          <OnlineAccessBanner sessionId={sessionId} />
        </div>
        <HostStatsBar sessionId={sessionId} state={state} />

        <section className="flex min-h-0 flex-1 flex-col bg-slate-100">
          <div className="shrink-0 border-b border-slate-200 bg-white px-3 py-3 md:px-6 md:py-4">
            <HostPhaseRail
              session={state?.session}
              questions={questions}
              onSelect={handleGoto}
              disabled={busy}
            />
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
            <div className="flex min-h-[280px] flex-col overflow-auto border-b border-slate-200 p-4 md:p-6 lg:border-b-0 lg:border-r">
              <HostControlBar
                sessionId={sessionId}
                session={state?.session}
                questions={questions}
                prizeCount={state?.quiz.prizeCount}
                participantCount={state?.participantCount}
                busy={busy}
                onPrevious={handlePrevious}
                onNext={handleNext}
                onStart={handleStart}
                onOpenQr={() => setShowQr(true)}
                onToggleRevealMode={handleToggleRevealMode}
              />
            </div>

            <aside className="min-h-[min(50vh,420px)] lg:min-h-0">
              <DisplayMonitorPreview sessionId={sessionId} />
            </aside>
          </div>
        </section>
      </div>

      {showQr && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="host-qr-title"
          onClick={() => setShowQr(false)}
        >
          <div
            className="theme-panel w-full max-w-sm rounded-2xl p-6 shadow-2xl md:max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="host-qr-title"
              className="text-center text-lg font-bold text-amber-800 md:text-xl"
            >
              {t("host.qrTitle")}
            </h2>
            <p className="theme-muted mt-2 text-center text-sm">{t("host.qrHint")}</p>

            {qrWarning && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-left text-xs text-red-700">
                {t("host.qrLocalhostWarning")}
              </p>
            )}

            {joinUrl && (
              <div className="mx-auto mt-6 w-fit rounded-2xl bg-white p-4 shadow-inner">
                <QRCodeSVG value={joinUrl} size={220} level="M" />
              </div>
            )}

            {joinUrl && (
              <p className="theme-muted mt-4 break-all text-center text-xs">
                {t("host.qrUrl")}: {joinUrl}
              </p>
            )}

            <button
              type="button"
              className="mt-6 w-full rounded-lg border border-slate-300 py-2 text-sm font-bold"
              onClick={() => setShowQr(false)}
            >
              {t("common.close")}
            </button>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
