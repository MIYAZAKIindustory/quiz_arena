import type { Question, QuizSession } from "@/types";

export type SessionStep =
  | { kind: "lobby" }
  | { kind: "sample" }
  | { kind: "question"; index: number }
  | { kind: "finished" };

export function buildSessionSteps(questions: Question[]): SessionStep[] {
  const sorted = [...questions].sort((a, b) => a.order - b.order);
  const steps: SessionStep[] = [{ kind: "lobby" }];
  if (sorted.some((q) => q.isSample)) {
    steps.push({ kind: "sample" });
  }
  const regular = sorted.filter((q) => !q.isSample);
  for (let i = 0; i < regular.length; i++) {
    steps.push({ kind: "question", index: i });
  }
  steps.push({ kind: "finished" });
  return steps;
}

export function sessionToStep(session: QuizSession): SessionStep {
  switch (session.phase) {
    case "lobby":
      return { kind: "lobby" };
    case "sample":
      return { kind: "sample" };
    case "question":
      return { kind: "question", index: session.currentQuestionIndex };
    case "finished":
      return { kind: "finished" };
  }
}

export function stepEquals(a: SessionStep, b: SessionStep): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "question" && b.kind === "question") {
    return a.index === b.index;
  }
  return true;
}

export function stepIndex(steps: SessionStep[], step: SessionStep): number {
  return steps.findIndex((s) => stepEquals(s, step));
}
