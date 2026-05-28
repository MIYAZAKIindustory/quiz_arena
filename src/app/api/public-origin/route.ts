import { NextResponse } from "next/server";
import { resolvePublicOriginForRequest } from "@/lib/public-url.server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const resolved = resolvePublicOriginForRequest(request);

  return NextResponse.json({
    origin: resolved.origin,
    source: resolved.source,
    internetReady: resolved.internetReady,
    ...(resolved.warning === "need_public_url"
      ? {
          warning: "need_public_url",
          hint: "Run npm run online (or set NEXT_PUBLIC_PUBLIC_URL) so phones on mobile data can join.",
        }
      : {}),
    ...(resolved.warning === "lan_only"
      ? {
          warning: "lan_only",
          hint: "This URL works only on the same Wi-Fi. Use npm run online for internet participants.",
        }
      : {}),
  });
}
