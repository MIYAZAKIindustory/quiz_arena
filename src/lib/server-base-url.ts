import { headers } from "next/headers";
import {
  getConfiguredPublicOrigin,
  resolvePublicOriginForRequest,
} from "@/lib/public-url.server";

/** サーバーコンポーネント用の公開ベース URL */
export async function getServerBaseUrl(): Promise<string> {
  const configured = getConfiguredPublicOrigin();
  if (configured) return configured.origin;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  if (host) return `${proto}://${host}`;

  return "http://localhost:3000";
}

/** API ルート用 */
export function getBaseUrlFromRequest(request: Request): string {
  return resolvePublicOriginForRequest(request).origin;
}
