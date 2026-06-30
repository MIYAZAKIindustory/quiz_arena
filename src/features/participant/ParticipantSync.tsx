"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  sessionLiveKey,
  type SessionLivePayload,
} from "@/lib/session-live-types";

interface ParticipantSyncProps {
  sessionId: string;
  enabled: boolean;
  initialKey: string;
  onLiveChange?: (payload: SessionLivePayload) => Promise<void>;
}

/** 司会進行の変更を SSE で受け取り、参加者画面を更新する */
export function ParticipantSync({
  sessionId,
  enabled,
  initialKey,
  onLiveChange,
}: ParticipantSyncProps) {
  const router = useRouter();
  const lastKeyRef = useRef(initialKey);
  const onLiveChangeRef = useRef(onLiveChange);

  useEffect(() => {
    lastKeyRef.current = initialKey;
  }, [initialKey]);

  useEffect(() => {
    onLiveChangeRef.current = onLiveChange;
  }, [onLiveChange]);

  useEffect(() => {
    if (!enabled) return;

    let es: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let closed = false;

    const applyPayload = async (data: SessionLivePayload) => {
      const key = sessionLiveKey(data);
      if (key === lastKeyRef.current) return;
      try {
        await onLiveChangeRef.current?.(data);
      } catch {
        /* ignore submit errors; still refresh to sync UI */
      }
      lastKeyRef.current = key;
      router.refresh();
    };

    const connect = () => {
      if (closed) return;
      es?.close();
      es = new EventSource(
        `/api/session/${sessionId}/live?t=${Date.now()}`
      );

      es.onmessage = (event) => {
        try {
          void applyPayload(JSON.parse(event.data) as SessionLivePayload);
        } catch {
          /* ignore malformed */
        }
      };

      es.onerror = () => {
        es?.close();
        es = null;
        if (!closed) {
          retryTimer = setTimeout(connect, 2000);
        }
      };
    };

    connect();

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
        if (!es || es.readyState === EventSource.CLOSED) {
          connect();
        }
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      closed = true;
      es?.close();
      if (retryTimer) clearTimeout(retryTimer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [sessionId, enabled, router]);

  return null;
}
