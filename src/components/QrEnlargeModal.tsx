"use client";

import { useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useLocale } from "@/components/LocaleProvider";

interface QrEnlargeModalProps {
  open: boolean;
  joinUrl: string;
  onClose: () => void;
}

export function QrEnlargeModal({ open, joinUrl, onClose }: QrEnlargeModalProps) {
  const { t } = useLocale();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !joinUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-enlarge-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[95vh] max-w-lg flex-col items-center overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:max-w-xl md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="qr-enlarge-title"
          className="mb-4 text-center text-lg font-bold text-slate-900 md:text-xl"
        >
          {t("display.qrEnlargeTitle")}
        </h2>

        <div className="rounded-2xl bg-white p-4 shadow-inner ring-2 ring-slate-100">
          <QRCodeSVG value={joinUrl} size={400} level="M" />
        </div>

        <p className="mt-4 max-w-full break-all text-center text-xs text-slate-500">
          {joinUrl}
        </p>

        <button
          type="button"
          className="mt-6 min-h-11 w-full rounded-xl bg-slate-800 px-6 py-2.5 text-base font-bold text-white hover:bg-slate-700"
          onClick={onClose}
        >
          {t("common.close")}
        </button>
      </div>
    </div>
  );
}
