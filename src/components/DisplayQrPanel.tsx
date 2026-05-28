"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useLocale } from "@/components/LocaleProvider";
import { JoinLanguageGuideStack } from "@/components/JoinLanguageGuide";
import { QrEnlargeModal } from "@/components/QrEnlargeModal";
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

  const qrSize = compact ? 140 : large ? 220 : 200;

  if (compact) {
    return (
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-2">
        <div className="flex flex-col items-center justify-center gap-2 p-2">
          <p className="text-center text-[10px] font-bold text-slate-800">
            {t("display.scanQr")}
          </p>
          {joinUrl && (
            <div className="rounded-xl bg-white p-2 shadow-lg">
              <QRCodeSVG value={joinUrl} size={qrSize} level="M" />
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

  return (
    <div className="grid h-full min-h-0 flex-1 grid-cols-[7fr_3fr]">
      {/* 左 7割: 言語説明のみ（英→中→日） */}
      <div className="flex min-h-0 flex-col overflow-hidden border-r border-slate-200 bg-gradient-to-b from-slate-50 to-white p-1.5">
        <JoinLanguageGuideStack quizLanguages={quizLanguages} variant="panel" />
      </div>

      {/* 右 3割: 上40% QR / 下60% 参加者一覧 */}
      <div className="grid min-h-0 grid-rows-[2fr_3fr]">
        <div className="flex min-h-0 flex-col items-center justify-center gap-2 overflow-hidden border-b border-slate-200 bg-white p-3">
          <p className="shrink-0 text-center text-sm font-bold leading-tight text-slate-800 md:text-base">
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
                className="flex max-h-full max-w-full shrink cursor-pointer items-center justify-center rounded-xl border-2 border-transparent bg-white p-2 shadow-lg transition hover:border-amber-400 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 md:p-3"
                onClick={() => setQrModalOpen(true)}
                aria-label={t("display.qrClickToEnlarge")}
              >
                <QRCodeSVG value={joinUrl} size={qrSize} level="M" />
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
          compact ? "text-xs" : "text-sm md:text-base"
        }`}
      >
        {title}
      </h2>
      <p
        className={`font-black text-emerald-700 ${
          compact ? "text-sm" : "text-lg md:text-xl"
        }`}
      >
        {count}
        <span
          className={`font-bold text-slate-500 ${
            compact ? "text-[10px]" : "text-xs"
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
              compact ? "h-5 w-5 text-[10px]" : "h-6 w-6 text-[10px] md:h-7 md:w-7 md:text-xs"
            }`}
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={`truncate font-bold text-slate-900 ${
                compact ? "text-[11px]" : "text-xs md:text-sm"
              }`}
            >
              {p.name}
            </p>
            {p.affiliation && (
              <p
                className={`truncate text-slate-600 ${
                  compact ? "text-[10px]" : "text-[10px] md:text-xs"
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
