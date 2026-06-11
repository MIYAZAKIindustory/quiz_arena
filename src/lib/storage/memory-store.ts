import "server-only";

import { existsSync, statSync } from "fs";
import { ensureCatalogQuiz, stripStoreForDisk } from "./catalog-quiz.server";
import { readStoreFromDisk, writeStoreToDisk } from "./file-persist.server";
import { findRuntimeQuiz } from "./runtime-quiz.server";
import { getStoreFilePath } from "./store-path.server";
import { createInitialStore } from "./seed";
import type { AppStore } from "@/types";

function repairSessionSnapshots(store: AppStore): void {
  for (const session of store.sessions) {
    if (session.quizSnapshot) continue;
    const runtime = findRuntimeQuiz(store, session.quizId);
    if (runtime) session.quizSnapshot = runtime;
  }
}

const GLOBAL_KEY = "__safety_quiz_store__";
const STORE_FILE = getStoreFilePath();

/** 開発時は常に有効。本番は QUIZ_STORE_PERSIST=1 で有効（npm run online 等） */
const USE_FILE_PERSISTENCE =
  process.env.NODE_ENV !== "production" ||
  process.env.QUIZ_STORE_PERSIST === "1";
const GLOBAL_MTIME_KEY = "__safety_quiz_store_disk_mtime__";
const UPDATE_RETRIES = 6;

type StoreGlobal = typeof globalThis & {
  [GLOBAL_KEY]?: AppStore;
  [GLOBAL_MTIME_KEY]?: number;
};

function getGlobalRef(): StoreGlobal {
  return globalThis as StoreGlobal;
}

function sleepSync(ms: number): void {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    /* spin */
  }
}

function syncFromDiskIfNewer(): void {
  if (!USE_FILE_PERSISTENCE || !existsSync(STORE_FILE)) return;

  const g = getGlobalRef();
  const diskMtime = statSync(STORE_FILE).mtimeMs;
  const cachedMtime = g[GLOBAL_MTIME_KEY] ?? 0;
  if (diskMtime <= cachedMtime) return;

  const disk = readStoreFromDisk();
  if (disk) {
    ensureCatalogQuiz(disk);
    repairSessionSnapshots(disk);
    g[GLOBAL_KEY] = disk;
    g[GLOBAL_MTIME_KEY] = diskMtime;
  }
}

function loadStore(): AppStore {
  const g = getGlobalRef();
  syncFromDiskIfNewer();

  if (g[GLOBAL_KEY]) return g[GLOBAL_KEY];

  if (USE_FILE_PERSISTENCE) {
  const disk = readStoreFromDisk();
  if (disk) {
    ensureCatalogQuiz(disk);
    repairSessionSnapshots(disk);
    g[GLOBAL_KEY] = disk;
    if (existsSync(STORE_FILE)) {
      g[GLOBAL_MTIME_KEY] = statSync(STORE_FILE).mtimeMs;
    }
    return disk;
  }
  }

  g[GLOBAL_KEY] = createInitialStore();
  ensureCatalogQuiz(g[GLOBAL_KEY]);
  repairSessionSnapshots(g[GLOBAL_KEY]);
  if (USE_FILE_PERSISTENCE) {
    writeStoreToDisk(stripStoreForDisk(g[GLOBAL_KEY]));
    if (existsSync(STORE_FILE)) {
      g[GLOBAL_MTIME_KEY] = statSync(STORE_FILE).mtimeMs;
    }
  }
  return g[GLOBAL_KEY];
}

function commitToMemoryAndDisk(store: AppStore): void {
  const g = getGlobalRef();
  ensureCatalogQuiz(store);
  g[GLOBAL_KEY] = store;
  if (USE_FILE_PERSISTENCE) {
    writeStoreToDisk(stripStoreForDisk(store));
    if (existsSync(STORE_FILE)) {
      g[GLOBAL_MTIME_KEY] = statSync(STORE_FILE).mtimeMs;
    }
  }
}

/** MVP用インメモリストア。Supabase接続時は repository 実装を差し替える */
export const memoryStore = {
  get(): AppStore {
    return loadStore();
  },

  update(mutator: (store: AppStore) => void): AppStore {
    if (!USE_FILE_PERSISTENCE) {
      const store = loadStore();
      mutator(store);
      commitToMemoryAndDisk(store);
      return store;
    }

    let lastError: unknown;
    for (let attempt = 0; attempt < UPDATE_RETRIES; attempt++) {
      try {
        const store = readStoreFromDisk() ?? loadStore();
        mutator(store);
        commitToMemoryAndDisk(store);
        return store;
      } catch (err) {
        lastError = err;
        sleepSync(20 * (attempt + 1));
        syncFromDiskIfNewer();
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("ストアの更新に失敗しました");
  },

  set(store: AppStore): void {
    commitToMemoryAndDisk(store);
  },

  reset(): void {
    this.set(createInitialStore());
  },
};
