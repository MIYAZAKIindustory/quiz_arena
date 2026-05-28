import type { UiLocale } from "@/lib/ui-locale";

export interface PublicOriginResponse {
  origin: string;
  source?: string;
  internetReady?: boolean;
  warning?: string;
  hint?: string;
}

/** 参加 QR / URL 用の公開 origin（トンネル URL を優先） */
export async function resolvePublicOrigin(): Promise<PublicOriginResponse> {
  if (typeof window === "undefined") {
    return { origin: "" };
  }

  try {
    const res = await fetch("/api/public-origin", { cache: "no-store" });
    if (!res.ok) {
      return {
        origin: window.location.origin,
        warning: "fetch_failed",
        internetReady: false,
      };
    }
    return res.json() as Promise<PublicOriginResponse>;
  } catch {
    return {
      origin: window.location.origin,
      warning: "fetch_failed",
      internetReady: false,
    };
  }
}

export function buildJoinUrl(
  origin: string,
  sessionId: string,
  ui?: UiLocale
): string {
  const base = `${origin.replace(/\/$/, "")}/join/${sessionId}`;
  if (!ui) return base;
  return `${base}?ui=${encodeURIComponent(ui)}`;
}
