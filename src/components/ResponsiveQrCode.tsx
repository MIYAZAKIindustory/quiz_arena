"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

interface ResponsiveQrCodeProps {
  value: string;
  className?: string;
  minSize?: number;
  maxSize?: number;
  level?: "L" | "M" | "Q" | "H";
}

/** 親要素いっぱいに収まる QR（解像度・レイアウトに追従） */
export function ResponsiveQrCode({
  value,
  className = "",
  minSize = 120,
  maxSize = 560,
  level = "M",
}: ResponsiveQrCodeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(minSize);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const side = Math.min(w, h) - 8;
      setSize(Math.max(minSize, Math.min(maxSize, side)));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [minSize, maxSize]);

  return (
    <div
      ref={containerRef}
      className={`flex h-full w-full min-h-0 items-center justify-center ${className}`}
    >
      {value ? <QRCodeSVG value={value} size={size} level={level} /> : null}
    </div>
  );
}
