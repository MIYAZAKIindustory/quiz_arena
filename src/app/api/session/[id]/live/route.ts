import { getSessionLivePayload, sessionLiveKey } from "@/lib/session-live";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const POLL_MS = 400;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: sessionId } = await params;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      let lastKey = "";
      let closed = false;

      const push = () => {
        if (closed) return;
        const payload = getSessionLivePayload(sessionId);
        if (!payload) return;
        const key = sessionLiveKey(payload);
        if (key === lastKey) return;
        lastKey = key;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
        );
      };

      push();
      const interval = setInterval(push, POLL_MS);

      request.signal.addEventListener("abort", () => {
        closed = true;
        clearInterval(interval);
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
