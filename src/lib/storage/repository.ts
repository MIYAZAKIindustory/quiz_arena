import { unstable_noStore } from "next/cache";
import { MAX_QUIZ_LANGUAGES } from "@/config/languageConfig";
import { getQuizLanguages } from "@/lib/quiz-languages";
import { normalizeQuiz } from "@/lib/quiz-normalize";
import { appConfig } from "@/config/appConfig";
import { createSampleQuestion } from "@/lib/sample-question";
import {
  BUILTIN_SAMPLE_QUIZ_ID,
  ensureCatalogQuiz,
  isBuiltinSampleQuizId,
} from "./catalog-quiz.server";
import {
  findQuizSnapshotInSessions,
  findRuntimeQuiz,
  pruneOrphanRuntimeQuizzes,
  removeRuntimeQuiz,
  upsertRuntimeQuiz,
} from "./runtime-quiz.server";
import { memoryStore } from "./memory-store";
import { sortQuestions } from "@/lib/questions";
import {
  buildSessionSteps,
  sessionToStep,
  stepIndex,
  type SessionStep,
} from "@/lib/session-steps";
import { calculateRankings } from "@/lib/scoring";
import type {
  Answer,
  AppStore,
  ChoiceLabel,
  Language,
  Participant,
  Question,
  Quiz,
  QuizSession,
  RankingEntry,
  SessionPhase,
} from "@/types";

function makeId(): string {
  return crypto.randomUUID();
}

function updateStore(mutator: (store: AppStore) => void): AppStore {
  return memoryStore.update(mutator);
}

export const repository = {
  getStore(): AppStore {
    return memoryStore.get();
  },

  getLanguages(): Language[] {
    return memoryStore.get().languages;
  },

  saveLanguages(languages: Language[]): Language[] {
    const next = languages
      .slice(0, MAX_QUIZ_LANGUAGES)
      .map((l) => ({
        ...l,
        code: l.code.trim(),
        name: l.name.trim(),
      }));
    return updateStore((s) => {
      s.languages = next;
    }).languages;
  },

  /** サーバー常駐はビルトインサンプルのみ（一覧 API 用） */
  getQuizzes(): Quiz[] {
    const catalog = this.getLanguages();
    return memoryStore
      .get()
      .quizzes.filter((q) => isBuiltinSampleQuizId(q.id))
      .map((q) => normalizeQuiz(q, catalog));
  },

  getQuiz(id: string): Quiz | undefined {
    const catalog = this.getLanguages();
    const store = memoryStore.get();
    const builtin = store.quizzes.find((x) => x.id === id);
    if (builtin) return normalizeQuiz(builtin, catalog);
    const runtime = findRuntimeQuiz(store, id);
    if (runtime) return normalizeQuiz(runtime, catalog);
    const snapshot = findQuizSnapshotInSessions(store, id);
    if (snapshot) return normalizeQuiz(snapshot, catalog);
    return undefined;
  },

  /** 開催中セッション用（スナップショットを最優先・Railway 複数台対策の一部） */
  getQuizForSession(session: QuizSession): Quiz | undefined {
    const catalog = this.getLanguages();
    if (session.quizSnapshot) {
      return normalizeQuiz(session.quizSnapshot, catalog);
    }
    return this.getQuiz(session.quizId);
  },

  getSortedQuestionsForSession(session: QuizSession): Question[] {
    const quiz = this.getQuizForSession(session);
    if (!quiz) return [];
    return sortQuestions(quiz.questions);
  },

  /** サンプルのみディスク永続。ユーザー作成分はメモリのみ（開催用） */
  saveQuiz(quiz: Quiz): Quiz {
    const normalized = normalizeQuiz(
      {
        ...quiz,
        updatedAt: new Date().toISOString(),
      },
      this.getLanguages()
    );
    if (isBuiltinSampleQuizId(normalized.id)) {
      return updateStore((s) => {
        ensureCatalogQuiz(s);
        s.quizzes[0] = normalized;
      }).quizzes[0]!;
    }
    updateStore((s) => {
      upsertRuntimeQuiz(s, normalized);
      for (const session of s.sessions) {
        if (session.quizId === normalized.id) {
          session.quizSnapshot = normalized;
        }
      }
    });
    return normalized;
  },

  /** @deprecated クイズ作成はブラウザ localStorage で行う */
  createQuiz(title: string): Quiz {
    const now = new Date().toISOString();
    const langs = this.getLanguages().slice(0, MAX_QUIZ_LANGUAGES);
    const langCodes = langs.map((l) => l.code);
    const quiz = normalizeQuiz(
      {
        id: makeId(),
        title: title.trim() || "新しいクイズ",
        participationCode: appConfig.defaultParticipationCode,
        adminPin: appConfig.defaultAdminPin,
        prizeCount: appConfig.defaultPrizeCount,
        languages: langs.map((l) => ({ ...l })),
        quizLanguageCodes: langCodes,
        displayLanguageCodes: langCodes.slice(0, 3),
        questions: [
          createSampleQuestion({ id: makeId(), languageCodes: langCodes }),
        ],
        createdAt: now,
        updatedAt: now,
      },
      langs
    );
    updateStore((s) => {
      upsertRuntimeQuiz(s, quiz);
    });
    return quiz;
  },

  deleteQuiz(id: string): void {
    if (isBuiltinSampleQuizId(id)) return;
    updateStore((s) => {
      removeRuntimeQuiz(s, id);
    });
  },

  verifyPin(pin: string): boolean {
    const store = memoryStore.get();
    if (store.quizzes.some((q) => q.adminPin === pin)) return true;
    return (store.runtimeQuizzes ?? []).some((q) => q.adminPin === pin);
  },

  listSessions(): {
    id: string;
    quizId: string;
    quizTitle: string;
    participationCode: string;
    phase: SessionPhase;
    participantCount: number;
    createdAt: string;
  }[] {
    const store = memoryStore.get();
    return store.sessions
      .map((session) => {
        const quiz = this.getQuizForSession(session);
        if (!quiz) return null;
        const participantCount = store.participants.filter(
          (p) => p.sessionId === session.id
        ).length;
        return {
          id: session.id,
          quizId: session.quizId,
          quizTitle: quiz.title,
          participationCode: quiz.participationCode,
          phase: session.phase,
          participantCount,
          createdAt: session.createdAt,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  deleteSession(sessionId: string): boolean {
    const session = this.getSession(sessionId);
    if (!session) return false;

    const quizId = session.quizId;
    updateStore((s) => {
      s.sessions = s.sessions.filter((x) => x.id !== sessionId);
      s.participants = s.participants.filter((p) => p.sessionId !== sessionId);
      s.answers = s.answers.filter((a) => a.sessionId !== sessionId);
    });
    if (!isBuiltinSampleQuizId(quizId)) {
      updateStore((s) => {
        pruneOrphanRuntimeQuizzes(s);
      });
    }
    return true;
  },

  createSession(quizId: string, quizSnapshot?: Quiz): QuizSession {
    const snapshot = quizSnapshot
      ? normalizeQuiz(quizSnapshot, this.getLanguages())
      : undefined;
    const session: QuizSession = {
      id: makeId(),
      quizId,
      phase: "lobby",
      currentQuestionIndex: -1,
      questionStartedAt: null,
      createdAt: new Date().toISOString(),
      revealAnswerAfterQuestion: false,
      answerRevealed: false,
      quizSnapshot: snapshot,
    };
    updateStore((s) => {
      if (snapshot) upsertRuntimeQuiz(s, snapshot);
      s.sessions.push(session);
    });
    return session;
  },

  getSession(id: string): QuizSession | undefined {
    return memoryStore.get().sessions.find((s) => s.id === id);
  },

  getSessionParticipants(sessionId: string): Participant[] {
    return memoryStore.get().participants.filter((p) => p.sessionId === sessionId);
  },

  getSessionAnswers(sessionId: string): Answer[] {
    return memoryStore.get().answers.filter((a) => a.sessionId === sessionId);
  },

  joinSession(
    sessionId: string,
    data: { name: string; affiliation: string; languageCode: string }
  ): { participant?: Participant; error?: string } {
    const store = memoryStore.get();
    const session = store.sessions.find((s) => s.id === sessionId);
    if (!session) return { error: "セッションが見つかりません" };

    const quiz = this.getQuizForSession(session);
    if (!quiz) return { error: "クイズが見つかりません" };

    const allowed = quiz.quizLanguageCodes ?? [];
    if (allowed.length > 0 && !allowed.includes(data.languageCode)) {
      return { error: "選択した言語はこのクイズでは利用できません" };
    }

    const participant: Participant = {
      id: makeId(),
      sessionId,
      name: data.name.trim(),
      affiliation: data.affiliation.trim(),
      languageCode: data.languageCode,
      joinedAt: new Date().toISOString(),
    };

    updateStore((s) => {
      s.participants.push(participant);
    });

    const saved = memoryStore
      .get()
      .participants.find((p) => p.id === participant.id);
    if (!saved) {
      return { error: "参加の保存に失敗しました。もう一度お試しください。" };
    }

    return { participant: saved };
  },

  getParticipant(id: string): Participant | undefined {
    return memoryStore.get().participants.find((p) => p.id === id);
  },

  setParticipantLanguage(
    participantId: string,
    sessionId: string,
    languageCode: string
  ): { ok: boolean; error?: string } {
    const session = this.getSession(sessionId);
    if (!session) return { ok: false, error: "セッションが見つかりません" };

    const quiz = this.getQuizForSession(session);
    if (!quiz) return { ok: false, error: "クイズが見つかりません" };

    const allowed = quiz.quizLanguageCodes ?? [];
    if (allowed.length > 0 && !allowed.includes(languageCode)) {
      return { ok: false, error: "選択した言語はこのクイズでは利用できません" };
    }

    const participant = this.getParticipant(participantId);
    if (!participant || participant.sessionId !== sessionId) {
      return { ok: false, error: "参加者が見つかりません" };
    }

    updateStore((s) => {
      const p = s.participants.find(
        (x) => x.id === participantId && x.sessionId === sessionId
      );
      if (p) p.languageCode = languageCode;
    });

    return { ok: true };
  },

  getSortedQuestions(quizId: string): Question[] {
    const quiz = this.getQuiz(quizId);
    if (!quiz) return [];
    return sortQuestions(quiz.questions);
  },

  getCurrentQuestion(session: QuizSession): Question | null {
    const questions = this.getSortedQuestionsForSession(session);
    if (session.phase === "sample") {
      return questions.find((q) => q.isSample) ?? null;
    }
    if (session.phase === "question") {
      const regular = questions.filter((q) => !q.isSample);
      return regular[session.currentQuestionIndex] ?? null;
    }
    return null;
  },

  startQuiz(sessionId: string): QuizSession | null {
    const session = this.getSession(sessionId);
    if (!session) return null;

    return updateStore((s) => {
      const idx = s.sessions.findIndex((x) => x.id === sessionId);
      if (idx < 0) return;
      s.sessions[idx] = {
        ...s.sessions[idx],
        phase: "sample",
        currentQuestionIndex: 0,
        questionStartedAt: new Date().toISOString(),
        answerRevealed: false,
      };
    }).sessions.find((x) => x.id === sessionId) ?? null;
  },

  goToStep(sessionId: string, step: SessionStep): QuizSession | null {
    const session = this.getSession(sessionId);
    if (!session) return null;

    const questions = this.getSortedQuestionsForSession(session);
    const hasSample = questions.some((q) => q.isSample);
    const regularCount = questions.filter((q) => !q.isSample).length;

    let phase: SessionPhase;
    let currentQuestionIndex = session.currentQuestionIndex;

    switch (step.kind) {
      case "lobby":
        phase = "lobby";
        currentQuestionIndex = 0;
        break;
      case "sample":
        if (!hasSample) return null;
        phase = "sample";
        currentQuestionIndex = 0;
        break;
      case "question":
        if (step.index < 0 || step.index >= regularCount) return null;
        phase = "question";
        currentQuestionIndex = step.index;
        break;
      case "finished":
        phase = "finished";
        currentQuestionIndex =
          regularCount > 0 ? regularCount - 1 : 0;
        break;
    }

    const startedAt =
      phase === "lobby" || phase === "finished"
        ? null
        : new Date().toISOString();

    return updateStore((s) => {
      const idx = s.sessions.findIndex((x) => x.id === sessionId);
      if (idx < 0) return;
      s.sessions[idx] = {
        ...s.sessions[idx],
        phase,
        currentQuestionIndex,
        questionStartedAt: startedAt,
        answerRevealed: false,
      };
    }).sessions.find((x) => x.id === sessionId) ?? null;
  },

  advanceSession(sessionId: string): QuizSession | null {
    const session = this.getSession(sessionId);
    if (!session) return null;

    const revealEnabled = session.revealAnswerAfterQuestion ?? false;
    const isQuestionPhase =
      session.phase === "sample" || session.phase === "question";

    if (revealEnabled && isQuestionPhase && !session.answerRevealed) {
      return updateStore((s) => {
        const idx = s.sessions.findIndex((x) => x.id === sessionId);
        if (idx < 0) return;
        s.sessions[idx] = {
          ...s.sessions[idx],
          answerRevealed: true,
        };
      }).sessions.find((x) => x.id === sessionId) ?? null;
    }

    const steps = buildSessionSteps(this.getSortedQuestionsForSession(session));
    const current = sessionToStep(session);
    const idx = stepIndex(steps, current);
    if (idx < 0 || idx >= steps.length - 1) return session;
    return this.goToStep(sessionId, steps[idx + 1]);
  },

  retreatSession(sessionId: string): QuizSession | null {
    const session = this.getSession(sessionId);
    if (!session) return null;

    if (session.answerRevealed) {
      return updateStore((s) => {
        const idx = s.sessions.findIndex((x) => x.id === sessionId);
        if (idx < 0) return;
        s.sessions[idx] = {
          ...s.sessions[idx],
          answerRevealed: false,
        };
      }).sessions.find((x) => x.id === sessionId) ?? null;
    }

    const steps = buildSessionSteps(this.getSortedQuestionsForSession(session));
    const current = sessionToStep(session);
    const idx = stepIndex(steps, current);
    if (idx <= 0) return session;
    return this.goToStep(sessionId, steps[idx - 1]);
  },

  setRevealAnswerMode(sessionId: string, enabled: boolean): QuizSession | null {
    return updateStore((s) => {
      const idx = s.sessions.findIndex((x) => x.id === sessionId);
      if (idx < 0) return;
      s.sessions[idx] = {
        ...s.sessions[idx],
        revealAnswerAfterQuestion: enabled,
      };
    }).sessions.find((x) => x.id === sessionId) ?? null;
  },

  getParticipantAnswer(
    sessionId: string,
    participantId: string,
    questionId: string
  ) {
    return memoryStore
      .get()
      .answers.find(
        (a) =>
          a.sessionId === sessionId &&
          a.participantId === participantId &&
          a.questionId === questionId
      );
  },

  submitAnswer(params: {
    sessionId: string;
    participantId: string;
    questionId: string;
    selected: ChoiceLabel;
    responseTimeSeconds: number;
  }): { answer?: Answer; error?: string } {
    const store = memoryStore.get();
    const session = store.sessions.find((s) => s.id === params.sessionId);
    if (!session) return { error: "セッションが見つかりません" };

    const existing = store.answers.find(
      (a) =>
        a.sessionId === params.sessionId &&
        a.participantId === params.participantId &&
        a.questionId === params.questionId
    );
    if (existing) return { error: "すでに回答済みです" };

    const quiz = this.getQuizForSession(session);
    if (!quiz) return { error: "クイズが見つかりません" };
    const question = quiz.questions.find((q) => q.id === params.questionId);
    if (!question) return { error: "問題が見つかりません" };

    const answer: Answer = {
      id: makeId(),
      sessionId: params.sessionId,
      participantId: params.participantId,
      questionId: params.questionId,
      selected: params.selected,
      responseTimeSeconds: params.responseTimeSeconds,
      isCorrect: question.correctAnswer === params.selected,
      confirmedAt: new Date().toISOString(),
    };

    updateStore((s) => {
      s.answers.push(answer);
    });

    return { answer };
  },

  hasParticipantAnswered(
    sessionId: string,
    participantId: string,
    questionId: string
  ): boolean {
    return memoryStore.get().answers.some(
      (a) =>
        a.sessionId === sessionId &&
        a.participantId === participantId &&
        a.questionId === questionId
    );
  },

  getAnsweredCount(sessionId: string, questionId: string): number {
    const ids = new Set(
      memoryStore
        .get()
        .answers.filter(
          (a) => a.sessionId === sessionId && a.questionId === questionId
        )
        .map((a) => a.participantId)
    );
    return ids.size;
  },

  getRankings(sessionId: string): RankingEntry[] {
    const session = this.getSession(sessionId);
    if (!session) return [];
    const participants = this.getSessionParticipants(sessionId);
    const quiz = this.getQuizForSession(session);
    if (!quiz) return [];
    const answers = this.getSessionAnswers(sessionId);
    return calculateRankings(participants, quiz.questions, answers);
  },

  getSessionState(sessionId: string) {
    unstable_noStore();
    const session = this.getSession(sessionId);
    if (!session) return null;

    const quiz = this.getQuizForSession(session);
    if (!quiz) return null;

    const questions = this.getSortedQuestionsForSession(session);
    const currentQuestion = this.getCurrentQuestion(session);
    const participants = this.getSessionParticipants(sessionId);
    const answeredCount = currentQuestion
      ? this.getAnsweredCount(sessionId, currentQuestion.id)
      : 0;

    return {
      session,
      quiz: {
        id: quiz.id,
        title: quiz.title,
        participationCode: quiz.participationCode,
        prizeCount: quiz.prizeCount,
        quizLanguageCodes: quiz.quizLanguageCodes,
        displayLanguageCodes: quiz.displayLanguageCodes,
      },
      availableLanguages: getQuizLanguages(quiz, this.getLanguages()),
      questions,
      currentQuestion,
      participantCount: participants.length,
      participants: [...participants].sort(
        (a, b) =>
          new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()
      ),
      answeredCount,
      rankings: session.phase === "finished" ? this.getRankings(sessionId) : [],
    };
  },
};
