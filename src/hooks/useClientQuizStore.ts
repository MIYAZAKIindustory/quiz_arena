"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createEmptyQuiz,
  loadClientStore,
  saveClientStore,
} from "@/lib/storage/client-persist";
import type { Quiz } from "@/types";

export function useClientQuizStore() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [ready, setReady] = useState(false);

  const persist = useCallback((next: Quiz[]) => {
    setQuizzes(next);
    saveClientStore({ quizzes: next });
  }, []);

  useEffect(() => {
    const store = loadClientStore();
    setQuizzes(store.quizzes);
    setReady(true);
  }, []);

  const upsertQuiz = useCallback(
    (quiz: Quiz) => {
      persist(
        quizzes.some((q) => q.id === quiz.id)
          ? quizzes.map((q) => (q.id === quiz.id ? quiz : q))
          : [...quizzes, quiz]
      );
    },
    [quizzes, persist]
  );

  const createQuiz = useCallback(
    (title: string) => {
      const quiz = createEmptyQuiz(title);
      persist([...quizzes, quiz]);
      return quiz;
    },
    [quizzes, persist]
  );

  const deleteQuiz = useCallback(
    (id: string) => {
      persist(quizzes.filter((q) => q.id !== id));
    },
    [quizzes, persist]
  );

  const replaceAll = useCallback(
    (next: Quiz[]) => {
      persist(next.length > 0 ? next : [createEmptyQuiz("サンプルクイズ")]);
    },
    [persist]
  );

  return {
    quizzes,
    ready,
    upsertQuiz,
    createQuiz,
    deleteQuiz,
    replaceAll,
    setQuizzes: persist,
  };
}
