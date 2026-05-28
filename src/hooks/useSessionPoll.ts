"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type SessionStateResponse } from "@/lib/api-client";

export function useSessionPoll(sessionId: string, intervalMs = 1500) {
  const [state, setState] = useState<SessionStateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getSessionState(sessionId);
      setState(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "取得エラー");
    }
  }, [sessionId]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, intervalMs);
    return () => clearInterval(id);
  }, [refresh, intervalMs]);

  return { state, error, refresh };
}
