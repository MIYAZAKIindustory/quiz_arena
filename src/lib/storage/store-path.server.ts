import "server-only";

import { join } from "path";

/** セッションデータ・公開URLファイルの保存ディレクトリ */
export function getQuizDataDir(): string {
  const configured = process.env.QUIZ_DATA_DIR?.trim();
  if (configured) return configured;
  return join(process.cwd(), ".data");
}

export function getStoreFilePath(): string {
  return join(getQuizDataDir(), "quiz-store.json");
}

export function getPublicUrlFilePath(): string {
  return join(getQuizDataDir(), "public-url.txt");
}
