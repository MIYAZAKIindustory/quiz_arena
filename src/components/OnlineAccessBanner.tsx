"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import {
  buildJoinUrl,
  resolvePublicOrigin,
  type PublicOriginResponse,
} from "@/lib/public-origin";

interface OnlineAccessBannerProps {
  sessionId?: string;
  compact?: boolean;
}

export function OnlineAccessBanner({
  sessionId,
  compact = false,
}: OnlineAccessBannerProps) {
  const { t, locale } = useLocale();
  const [info, setInfo] = useState<PublicOriginResponse | null>(null);
  const [joinUrl, setJoinUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    const data = await resolvePublicOrigin();
    setInfo(data);
    if (sessionId && data.origin) {
      setJoinUrl(buildJoinUrl(data.origin, sessionId, locale));
    } else {
      setJoinUrl("");
    }
  }, [sessionId, locale]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]);

  if (!info) return null;

  const ready = info.internetReady === true;
  const joinReady = ready && !!joinUrl;

  const copyTarget = joinUrl || info.origin;

  const handleCopy = async () => {
    if (!copyTarget) return;
    try {
      await navigator.clipboard.writeText(copyTarget);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className={`rounded-xl border px-3 py-2 ${
        ready
          ? "border-emerald-300 bg-emerald-50 text-emerald-950"
          : "border-amber-400 bg-amber-50 text-amber-950"
      } ${compact ? "text-xs" : "text-sm"}`}
    >
      <p className="font-bold">
        {ready ? t("online.bannerReady") : t("online.bannerNotReady")}
      </p>

      {!ready && (
        <p className="mt-1 leading-snug">{t("online.bannerHint")}</p>
      )}

      {ready && info.origin && (
        <p className="mt-1 break-all font-mono text-[11px] md:text-xs">
          {t("online.publicBaseUrl")}: {info.origin}
        </p>
      )}

      {joinReady && (
        <p className="mt-1 break-all font-mono text-[11px] md:text-xs">
          {t("host.qrUrl")}: {joinUrl}
        </p>
      )}

      {copyTarget && (
        <button
          type="button"
          onClick={handleCopy}
          className="mt-2 rounded-lg border border-current px-3 py-1 text-xs font-bold hover:bg-white/60"
        >
          {copied ? t("online.copied") : t("online.copyUrl")}
        </button>
      )}
    </div>
  );
}
