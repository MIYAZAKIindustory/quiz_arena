import "server-only";

import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from "fs";
import { FALLBACK_QUIZ_LANGUAGES } from "@/lib/quiz-languages";
import { getQuizDataDir, getStoreFilePath } from "./store-path.server";
import { createInitialStore } from "./seed";
import type { AppStore } from "@/types";

const STORE_DIR = getQuizDataDir();
const STORE_FILE = getStoreFilePath();

let lastMtime = 0;

function repairStore(store: AppStore): AppStore {
  if (!store.languages?.length) {
    store.languages = FALLBACK_QUIZ_LANGUAGES.map((l) => ({ ...l, id: l.id }));
  }
  if (!store.quizzes) store.quizzes = [];
  if (!store.runtimeQuizzes) store.runtimeQuizzes = [];
  if (!store.sessions) store.sessions = [];
  if (!store.participants) store.participants = [];
  if (!store.answers) store.answers = [];
  return store;
}

export function readStoreFromDisk(): AppStore | null {
  if (!existsSync(STORE_FILE)) return null;
  try {
    return repairStore(JSON.parse(readFileSync(STORE_FILE, "utf8")) as AppStore);
  } catch {
    return null;
  }
}

export function writeStoreToDisk(store: AppStore): void {
  mkdirSync(STORE_DIR, { recursive: true });
  const tmp = `${STORE_FILE}.tmp`;
  writeFileSync(tmp, JSON.stringify(store), "utf8");
  renameSync(tmp, STORE_FILE);
  lastMtime = statSync(STORE_FILE).mtimeMs;
}

export function syncStoreFromDisk(
  getCurrent: () => AppStore | undefined,
  setCurrent: (store: AppStore) => void
): void {
  if (!existsSync(STORE_FILE)) return;
  const mtime = statSync(STORE_FILE).mtimeMs;
  if (mtime === lastMtime) return;
  const disk = readStoreFromDisk();
  if (disk) {
    setCurrent(disk);
    lastMtime = mtime;
  }
}

export function loadInitialStore(): AppStore {
  return repairStore(readStoreFromDisk() ?? createInitialStore());
}
