import { appConfig } from "@/config/appConfig";
import { normalizeQuiz } from "@/lib/quiz-normalize";
import { createSampleQuestion } from "@/lib/sample-question";
import { createInitialStore } from "@/lib/storage/seed";
import type { AppStore, Quiz } from "@/types";

export const EXPORT_FORMAT_VERSION = 1;
const STORAGE_KEY = "quiz-arena-client-store";

export interface QuizExportPackage {
  formatVersion: number;
  exportedAt: string;
  app: "quiz-arena";
  quizzes: Quiz[];
}

function makeId(): string {
  return crypto.randomUUID();
}

function repairQuizzes(raw: unknown): Quiz[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((q): q is Quiz => !!q && typeof q === "object" && "id" in q)
    .map((q) => normalizeQuiz(q as Quiz));
}

export function loadClientStore(): AppStore {
  if (typeof window === "undefined") {
    return createInitialStore();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialStore();
      saveClientStore(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppStore>;
    const quizzes = repairQuizzes(parsed.quizzes);
    return {
      languages: [],
      quizzes: quizzes.length > 0 ? quizzes : createInitialStore().quizzes,
      sessions: [],
      participants: [],
      answers: [],
    };
  } catch {
    const initial = createInitialStore();
    saveClientStore(initial);
    return initial;
  }
}

export function getClientQuizById(id: string): Quiz | undefined {
  return loadClientStore().quizzes.find((q) => q.id === id);
}

export function saveClientStore(store: Pick<AppStore, "quizzes">): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      quizzes: store.quizzes,
      savedAt: new Date().toISOString(),
    })
  );
}

export function buildExportPackage(quizzes: Quiz[]): QuizExportPackage {
  return {
    formatVersion: EXPORT_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    app: "quiz-arena",
    quizzes: quizzes.map((q) => normalizeQuiz(q)),
  };
}

/** ファイル名に使えない文字を除去 */
export function sanitizeExportBasename(title: string): string {
  const s = title
    .trim()
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return s.slice(0, 80) || "quiz";
}

export function buildExportFilename(
  quizzes: Quiz[],
  quizTitle?: string
): string {
  const date = new Date().toISOString().slice(0, 10);
  const title =
    quizTitle?.trim() ||
    (quizzes.length === 1 ? quizzes[0]?.title : "") ||
    "";
  const base = title ? sanitizeExportBasename(title) : "quiz-arena";
  return `${base}-${date}.json`;
}

export function downloadExportPackage(
  quizzes: Quiz[],
  quizTitle?: string
): void {
  const pkg = buildExportPackage(quizzes);
  const blob = new Blob([JSON.stringify(pkg, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = buildExportFilename(quizzes, quizTitle);
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportFile(text: string): Quiz[] {
  const data = JSON.parse(text) as QuizExportPackage | Quiz[];
  if (Array.isArray(data)) {
    return repairQuizzes(data);
  }
  if (data && typeof data === "object" && "quizzes" in data) {
    if (
      "formatVersion" in data &&
      typeof data.formatVersion === "number" &&
      data.formatVersion > EXPORT_FORMAT_VERSION
    ) {
      throw new Error("NEWER_FORMAT");
    }
    return repairQuizzes((data as QuizExportPackage).quizzes);
  }
  throw new Error("INVALID_FORMAT");
}

export function createEmptyQuiz(title: string): Quiz {
  const now = new Date().toISOString();
  const langs = [
    { id: makeId(), code: "ja", name: "日本語" },
    { id: makeId(), code: "en", name: "English" },
    { id: makeId(), code: "zh", name: "中文" },
  ];
  const langCodes = langs.map((l) => l.code);
  return normalizeQuiz({
    id: makeId(),
    title: title.trim() || "新しいクイズ",
    participationCode: appConfig.defaultParticipationCode,
    adminPin: appConfig.defaultAdminPin,
    prizeCount: appConfig.defaultPrizeCount,
    languages: langs,
    quizLanguageCodes: langCodes,
    displayLanguageCodes: langCodes.slice(0, 3),
    questions: [
      createSampleQuestion({ id: makeId(), languageCodes: langCodes }),
    ],
    createdAt: now,
    updatedAt: now,
  });
}

export function verifyAdminPin(pin: string, quizzes: Quiz[]): boolean {
  if (!pin.trim()) return false;
  if (pin === appConfig.defaultAdminPin) return true;
  return quizzes.some((q) => q.adminPin === pin);
}
