import "server-only";

import { BUILTIN_SAMPLE_QUIZ_ID, createBuiltinSampleQuiz } from "./seed";
import type { AppStore, Quiz } from "@/types";

export { BUILTIN_SAMPLE_QUIZ_ID };

export function isBuiltinSampleQuizId(id: string): boolean {
  return id === BUILTIN_SAMPLE_QUIZ_ID;
}

/** サーバーに永続するのはビルトインサンプルの1件のみ */
export function ensureCatalogQuiz(store: AppStore): Quiz {
  const existing = store.quizzes.find((q) => q.id === BUILTIN_SAMPLE_QUIZ_ID);
  const sample = createBuiltinSampleQuiz();
  if (existing?.createdAt) {
    sample.createdAt = existing.createdAt;
  }
  store.quizzes = [sample];
  return sample;
}

export function stripStoreForDisk(store: AppStore): AppStore {
  const sample = ensureCatalogQuiz({
    ...store,
    quizzes: [...store.quizzes],
  });
  return {
    ...store,
    quizzes: [sample],
    runtimeQuizzes: store.runtimeQuizzes ?? [],
  };
}
