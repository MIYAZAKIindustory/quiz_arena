"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { JoinLanguageGuideStack } from "@/components/JoinLanguageGuide";
import { QrEnlargeModal } from "@/components/QrEnlargeModal";
import { ResponsiveQrCode } from "@/components/ResponsiveQrCode";
import { useDisplayLangGuide } from "@/hooks/useDisplayLangGuide";
import { buildJoinUrl, resolvePublicOrigin } from "@/lib/public-origin";
import type { UiLocale } from "@/lib/ui-locale";
import type { Language } from "@/types";

export interface DisplayParticipant {
  id: string;
  name: string;
  affiliation: string;
  joinedAt: string;
}

interface DisplayQrPanelProps {
  sessionId: string;
  participantCount?: number;
  participants?: DisplayParticipant[];
  quizLanguages?: Language[];
  large?: boolean;
  compact?: boolean;
}

export function DisplayQrPanel({
  sessionId,
  participantCount = 0,
  participants = [],
  quizLanguages = [],
  large = false,
  compact = false,
}: DisplayQrPanelProps) {
  const { t, locale } = useLocale();
  const { enabled: showLanguageGuide } = useDisplayLangGuide();
  const [joinUrl, setJoinUrl] = useState("");
  const [qrWarning, setQrWarning] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  useEffect(() => {
    resolvePublicOrigin().then(({ origin, warning, internetReady }) => {
      setJoinUrl(buildJoinUrl(origin, sessionId, locale as UiLocale));
      setQrWarning(
        !!warning || internetReady === false || origin.includes("localhost")
      );
    });
  }, [sessionId, locale]);

  if (compact) {
    return (
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-2">
        <div className="flex min-h-0 flex-col items-center justify-center gap-2 p-2">
          <p className="text-center text-[10px] font-bold text-slate-800">
            {t("display.scanQr")}
          </p>
          {joinUrl && (
            <div className="h-[140px] w-full max-w-[160px] rounded-xl bg-white p-2 shadow-lg">
              <ResponsiveQrCode value={joinUrl} minSize={100} maxSize={140} />
            </div>
          )}
        </div>
        <div className="flex min-h-0 flex-col bg-white/60 p-2">
          <ParticipantListHeader
            compact
            title={t("display.participantList")}
            count={participantCount}
            peopleLabel={t("display.people")}
          />
          <ParticipantList
            compact
            participants={participants}
            emptyLabel={t("display.participantListEmpty")}
          />
        </div>
      </div>
    );
  }

  if (!showLanguageGuide) {
    return (
      <div className="display-qr-panel grid h-full min-h-0 flex-1 grid-cols-2">
        <div className="flex min-h-0 flex-col border-r border-slate-200 bg-white p-[clamp(0.5rem,1.5vmin,1.25rem)]">
          <p className="shrink-0 text-center text-[clamp(0.875rem,2vmin,1.25rem)] font-bold leading-tight text-slate-800">
            {t("display.scanQr")}
          </p>

          {qrWarning && (
            <p className="mt-1 shrink-0 rounded bg-red-50 px-2 py-1 text-center text-[10px] leading-tight text-red-700">
              {t("host.qrLocalhostWarning")}
            </p>
          )}

          {joinUrl && (
            <>
              <button
                type="button"
                className="mt-2 flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-transparent bg-white p-[clamp(0.25rem,1vmin,0.75rem)] shadow-lg transition hover:border-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                onClick={() => setQrModalOpen(true)}
                aria-label={t("display.qrClickToEnlarge")}
              >
                <div className="min-h-0 w-full max-w-[min(100%,52vh)] flex-1">
                  <ResponsiveQrCode
                    value={joinUrl}
                    minSize={large ? 180 : 160}
                    maxSize={large ? 520 : 480}
                  />
                </div>
              </button>
              <p className="mt-1 shrink-0 text-center text-[clamp(0.625rem,1.2vmin,0.875rem)] font-medium text-amber-700">
                {t("display.qrClickToEnlarge")}
              </p>
            </>
          )}
        </div>

        <div className="flex min-h-0 flex-col bg-white/90 p-[clamp(0.5rem,1.5vmin,1.25rem)]">
          <ParticipantListHeader
            title={t("display.participantList")}
            count={participantCount}
            peopleLabel={t("display.people")}
          />
          <ParticipantList
            participants={participants}
            emptyLabel={t("display.participantListEmpty")}
          />
        </div>

        <QrEnlargeModal
          open={qrModalOpen}
          joinUrl={joinUrl}
          onClose={() => setQrModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="display-qr-panel grid h-full min-h-0 flex-1 grid-cols-[7fr_3fr]">
      <div className="flex min-h-0 flex-col overflow-hidden border-r border-slate-200 bg-gradient-to-b from-slate-50 to-white p-1.5">
        <JoinLanguageGuideStack quizLanguages={quizLanguages} variant="panel" />
      </div>

      <div className="grid min-h-0 grid-rows-[2fr_3fr]">
        <div className="flex min-h-0 flex-col items-center justify-center gap-2 overflow-hidden border-b border-slate-200 bg-white p-3">
          <p className="shrink-0 text-center text-[clamp(0.75rem,1.8vmin,1rem)] font-bold leading-tight text-slate-800">
            {t("display.scanQr")}
          </p>

          {qrWarning && (
            <p className="shrink-0 rounded bg-red-50 px-2 py-1 text-center text-[10px] leading-tight text-red-700">
              {t("host.qrLocalhostWarning")}
            </p>
          )}

          {joinUrl && (
            <>
              <button
                type="button"
                className="flex max-h-full w-full min-h-0 max-w-full flex-1 cursor-pointer items-center justify-center rounded-xl border-2 border-transparent bg-white p-2 shadow-lg transition hover:border-amber-400 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                onClick={() => setQrModalOpen(true)}
                aria-label={t("display.qrClickToEnlarge")}
              >
                <div className="h-full w-full max-h-[22vh] min-h-[120px]">
                  <ResponsiveQrCode value={joinUrl} minSize={120} maxSize={280} />
                </div>
              </button>
              <p className="shrink-0 text-center text-[10px] font-medium text-amber-700 md:text-xs">
                {t("display.qrClickToEnlarge")}
              </p>
            </>
          )}
        </div>

        <div className="flex min-h-0 flex-col bg-white/90 p-3 md:p-4">
          <ParticipantListHeader
            title={t("display.participantList")}
            count={participantCount}
            peopleLabel={t("display.people")}
          />
          <ParticipantList
            participants={participants}
            emptyLabel={t("display.participantListEmpty")}
          />
        </div>
      </div>

      <QrEnlargeModal
        open={qrModalOpen}
        joinUrl={joinUrl}
        onClose={() => setQrModalOpen(false)}
      />
    </div>
  );
}

function ParticipantListHeader({
  title,
  count,
  peopleLabel,
  compact = false,
}: {
  title: string;
  count: number;
  peopleLabel: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`mb-2 flex shrink-0 items-baseline justify-between gap-2 border-b border-slate-200 pb-2 ${
        compact ? "" : "md:mb-3"
      }`}
    >
      <h2
        className={`font-bold text-slate-800 ${
          compact
            ? "text-xs"
            : "text-[clamp(0.75rem,1.6vmin,1rem)]"
        }`}
      >
        {title}
      </h2>
      <p
        className={`font-black text-emerald-700 ${
          compact ? "text-sm" : "text-[clamp(1rem,2.5vmin,1.5rem)]"
        }`}
      >
        {count}
        <span
          className={`font-bold text-slate-500 ${
            compact ? "text-[10px]" : "text-[clamp(0.625rem,1.2vmin,0.75rem)]"
          }`}
        >
          {peopleLabel}
        </span>
      </p>
    </div>
  );
}

function ParticipantList({
  participants,
  emptyLabel,
  compact = false,
}: {
  participants: DisplayParticipant[];
  emptyLabel: string;
  compact?: boolean;
}) {
  return (
    <ul
      className={`min-h-0 flex-1 overflow-y-auto ${
        compact ? "space-y-1" : "space-y-1.5"
      }`}
    >
      {participants.length === 0 && (
        <li
          className={`text-center text-slate-400 ${
            compact ? "py-4 text-[10px]" : "py-6 text-sm"
          }`}
        >
          {emptyLabel}
        </li>
      )}
      {participants.map((p, index) => (
        <li
          key={p.id}
          className={`flex items-start gap-2 rounded-lg border border-slate-200 bg-white ${
            compact ? "px-2 py-1" : "px-2 py-1.5 md:px-2.5 md:py-2"
          }`}
        >
          <span
            className={`flex shrink-0 items-center justify-center rounded-full bg-amber-500 font-bold text-slate-950 ${
              compact
                ? "h-5 w-5 text-[10px]"
                : "h-[clamp(1.25rem,2.5vmin,1.75rem)] w-[clamp(1.25rem,2.5vmin,1.75rem)] text-[clamp(0.625rem,1.2vmin,0.75rem)]"
            }`}
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={`truncate font-bold text-slate-900 ${
                compact
                  ? "text-[11px]"
                  : "text-[clamp(0.75rem,1.5vmin,0.875rem)]"
              }`}
            >
              {p.name}
            </p>
            {p.affiliation && (
              <p
                className={`truncate text-slate-600 ${
                  compact
                    ? "text-[10px]"
                    : "text-[clamp(0.625rem,1.2vmin,0.75rem)]"
                }`}
              >
                {p.affiliation}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
