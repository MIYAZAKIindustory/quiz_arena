"use client";

import { getClientQuizById } from "@/lib/storage/client-persist";
import type { Quiz } from "@/types";

/** 開催時にサーバーへ送るクイズ本体（localStorage 優先） */
export function resolveQuizPayloadForSession(quizId: string): Quiz | undefined {
  return getClientQuizById(quizId);
}
