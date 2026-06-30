import type {
  Answer,
  Language,
  Quiz,
  QuizSession,
  RankingEntry,
} from "@/types";

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  let data: { error?: string } & Record<string, unknown>;
  try {
    data = (await res.json()) as { error?: string } & Record<string, unknown>;
  } catch {
    throw new Error(
      res.ok ? "レスポンスの解析に失敗しました" : `サーバーエラー (${res.status})`
    );
  }
  if (!res.ok) throw new Error(data.error ?? "リクエストに失敗しました");
  return data as T;
}

export const api = {
  verifyPin: (pin: string) =>
    fetchJson<{ ok: boolean }>("/api/auth/verify-pin", {
      method: "POST",
      body: JSON.stringify({ pin }),
    }),

  getLanguages: () => fetchJson<{ languages: Language[] }>("/api/languages"),

  saveLanguages: (languages: Language[]) =>
    fetchJson<{ languages: Language[] }>("/api/languages", {
      method: "PUT",
      body: JSON.stringify({ languages }),
    }),

  getQuizzes: () => fetchJson<{ quizzes: Quiz[] }>("/api/quiz"),

  getQuiz: (id: string) => fetchJson<{ quiz: Quiz }>(`/api/quiz/${id}`),

  saveQuiz: (quiz: Quiz) =>
    fetchJson<{ quiz: Quiz }>("/api/quiz", {
      method: "POST",
      body: JSON.stringify({ quiz }),
    }),

  listSessions: () =>
    fetchJson<{ sessions: SessionSummary[] }>("/api/session", {
      cache: "no-store",
    }),

  createQuiz: (title: string) =>
    fetchJson<{ quiz: Quiz }>("/api/quiz", {
      method: "POST",
      body: JSON.stringify({ action: "create", title }),
    }),

  deleteQuiz: (quizId: string) =>
    fetchJson<{ ok: boolean }>(`/api/quiz/${quizId}`, { method: "DELETE" }),

  createSession: (quizId: string, quiz?: Quiz) =>
    fetchJson<{ session: QuizSession }>("/api/session", {
      method: "POST",
      body: JSON.stringify({ quizId, quiz }),
    }),

  getSessionState: (sessionId: string) =>
    fetchJson<SessionStateResponse>(`/api/session/${sessionId}`),

  joinSession: (
    sessionId: string,
    body: {
      name: string;
      affiliation: string;
      languageCode: string;
    }
  ) =>
    fetchJson<{ participant: { id: string } }>(
      `/api/session/${sessionId}/join`,
      { method: "POST", body: JSON.stringify(body) }
    ),

  submitAnswer: (
    sessionId: string,
    body: {
      participantId: string;
      questionId: string;
      selected: string;
      responseTimeSeconds: number;
    }
  ) =>
    fetchJson<{ answer: Answer }>(`/api/session/${sessionId}/answer`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  deleteSession: (sessionId: string) =>
    fetchJson<{ ok: boolean }>(`/api/session/${sessionId}`, {
      method: "DELETE",
    }),

  sessionControl: (
    sessionId: string,
    action: "start" | "next" | "previous" | "goto" | "setRevealMode",
    options?: {
      step?: import("@/lib/session-steps").SessionStep;
      enabled?: boolean;
    }
  ) =>
    fetchJson<{ session: QuizSession }>(`/api/session/${sessionId}/control`, {
      method: "POST",
      body: JSON.stringify({
        action,
        step: options?.step,
        enabled: options?.enabled,
      }),
    }),
};

export interface SessionSummary {
  id: string;
  quizId: string;
  quizTitle: string;
  participationCode: string;
  phase: import("@/types").SessionPhase;
  participantCount: number;
  createdAt: string;
}

export interface SessionStateResponse {
  session: QuizSession;
  quiz: {
    id: string;
    title: string;
    participationCode: string;
    prizeCount: number;
    displayLanguageCodes: string[];
  };
  currentQuestion: import("@/types").Question | null;
  questions: import("@/types").Question[];
  availableLanguages: Language[];
  participantCount: number;
  participants: {
    id: string;
    name: string;
    affiliation: string;
    joinedAt: string;
  }[];
  answeredCount: number;
  rankings: RankingEntry[];
}
