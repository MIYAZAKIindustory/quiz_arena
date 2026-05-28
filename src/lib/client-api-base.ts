/** クライアントの fetch 用ベース URL（LAN 参加時の localhost ずれを補正） */
export function resolveClientApiBase(serverBaseUrl: string): string {
  const trimmed = serverBaseUrl.replace(/\/$/, "");
  if (typeof window === "undefined") return trimmed;

  try {
    const server = new URL(trimmed);
    const loc = window.location;
    const serverIsLocal =
      server.hostname === "localhost" || server.hostname === "127.0.0.1";
    const clientIsLocal =
      loc.hostname === "localhost" || loc.hostname === "127.0.0.1";
    if (serverIsLocal && !clientIsLocal) {
      return loc.origin;
    }
  } catch {
    /* use server base */
  }
  return trimmed;
}
