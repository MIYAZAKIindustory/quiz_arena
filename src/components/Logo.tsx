"use client";

import { useState } from "react";
import { appConfig } from "@/config/appConfig";

interface LogoProps {
  className?: string;
}

export function Logo({ className = "" }: LogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`app-logo-fallback flex shrink-0 items-center justify-center rounded bg-amber-100 text-sm font-bold text-amber-700 ${className}`}
        aria-hidden
      >
        SQ
      </div>
    );
  }

  return (
    <div className={`app-logo shrink-0 ${className}`}>
      <img
        src={appConfig.logoPath}
        alt={`${appConfig.appName} Logo`}
        onError={() => setHasError(true)}
        onLoad={() => setHasError(false)}
      />
    </div>
  );
}
