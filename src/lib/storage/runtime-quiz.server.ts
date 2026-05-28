import "server-only";

import type { AppStore, Quiz } from "@/types";

export function upsertRuntimeQuiz(store: AppStore, quiz: Quiz): void {
  if (!store.runtimeQuizzes) store.runtimeQuizzes = [];
  const idx = store.runtimeQuizzes.findIndex((q) => q.id === quiz.id);
  if (idx >= 0) store.runtimeQuizzes[idx] = quiz;
  else store.runtimeQuizzes.push(quiz);
}

export function removeRuntimeQuiz(store: AppStore, quizId: string): void {
  if (!store.runtimeQuizzes) return;
  store.runtimeQuizzes = store.runtimeQuizzes.filter((q) => q.id !== quizId);
}

export function findRuntimeQuiz(
  store: AppStore,
  quizId: string
): Quiz | undefined {
  return store.runtimeQuizzes?.find((q) => q.id === quizId);
}

export function findQuizSnapshotInSessions(
  store: AppStore,
  quizId: string
): Quiz | undefined {
  return store.sessions.find((s) => s.quizId === quizId && s.quizSnapshot)
    ?.quizSnapshot;
}

export function pruneOrphanRuntimeQuizzes(store: AppStore): void {
  if (!store.runtimeQuizzes?.length) return;
  const activeQuizIds = new Set(store.sessions.map((s) => s.quizId));
  store.runtimeQuizzes = store.runtimeQuizzes.filter((q) =>
    activeQuizIds.has(q.id)
  );
}
