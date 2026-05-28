import "server-only";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import os from "os";
import {
  getPublicUrlFilePath,
  getQuizDataDir,
} from "@/lib/storage/store-path.server";

export type PublicUrlSource =
  | "quiz_public_url"
  | "next_public_url"
  | "file"
  | "request-host"
  | "localhost";

export interface ResolvedPublicOrigin {
  origin: string;
  source: PublicUrlSource;
  /** 同一 Wi‑Fi 以外のスマホ（モバイル回線）から参加可能 */
  internetReady: boolean;
  warning?: "need_public_url" | "lan_only";
}

function stripSlash(url: string): string {
  return url.replace(/\/$/, "");
}

export function readPublicUrlFile(): string | null {
  const file = getPublicUrlFilePath();
  if (!existsSync(file)) return null;
  try {
    const url = readFileSync(file, "utf8").trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) return null;
    return stripSlash(url);
  } catch {
    return null;
  }
}

export function writePublicUrlFile(url: string): void {
  mkdirSync(getQuizDataDir(), { recursive: true });
  writeFileSync(getPublicUrlFilePath(), stripSlash(url), "utf8");
}

export function getConfiguredPublicOrigin(): {
  origin: string;
  source: PublicUrlSource;
} | null {
  const quiz = process.env.QUIZ_PUBLIC_URL?.trim();
  if (quiz) {
    return { origin: stripSlash(quiz), source: "quiz_public_url" };
  }
  const next = process.env.NEXT_PUBLIC_PUBLIC_URL?.trim();
  if (next) {
    return { origin: stripSlash(next), source: "next_public_url" };
  }
  const file = readPublicUrlFile();
  if (file) {
    return { origin: file, source: "file" };
  }
  return null;
}

function isLocalHostname(host: string): boolean {
  const h = host.split(":")[0]?.toLowerCase() ?? "";
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h.startsWith("192.168.") ||
    h.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(h)
  );
}

function getLanIPv4(): string | null {
  const interfaces = os.networkInterfaces();
  for (const ifaces of Object.values(interfaces)) {
    if (!ifaces) continue;
    for (const iface of ifaces) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return null;
}

export function resolvePublicOriginForRequest(
  request: Request
): ResolvedPublicOrigin {
  const configured = getConfiguredPublicOrigin();
  if (configured) {
    return {
      origin: configured.origin,
      source: configured.source,
      internetReady: true,
    };
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto") ??
    new URL(request.url).protocol.replace(":", "") ??
    "http";

  if (host && !isLocalHostname(host)) {
    return {
      origin: `${proto}://${host}`,
      source: "request-host",
      internetReady: true,
    };
  }

  if (process.env.QUIZ_ALLOW_LAN_FALLBACK === "1") {
    const lan = getLanIPv4();
    const port = host?.split(":")[1] ?? process.env.PORT ?? "3000";
    if (lan) {
      return {
        origin: `http://${lan}:${port}`,
        source: "request-host",
        internetReady: false,
        warning: "lan_only",
      };
    }
  }

  const fallback = host
    ? `${proto}://${host}`
    : stripSlash(new URL(request.url).origin);

  return {
    origin: fallback,
    source: "localhost",
    internetReady: false,
    warning: "need_public_url",
  };
}
