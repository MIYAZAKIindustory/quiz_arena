import { resolvePublicOriginForRequest } from "@/lib/public-url.server";

/** スマホからの POST 後リダイレクト等で使う公開 origin */
export function getRequestOrigin(request: Request): string {
  return resolvePublicOriginForRequest(request).origin;
}
