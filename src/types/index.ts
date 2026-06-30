export type ChoiceLabel = "A" | "B" | "C" | "D";

export interface Language {
  id: string;
  code: string;
  name: string;
}

export interface QuestionTranslation {
  languageCode: string;
  text: string;
  choiceA: string;
  choiceB: string;
  choiceC: string;
  choiceD: string;
  explanation: string;
}

export interface Question {
  id: string;
  order: number;
  correctAnswer: ChoiceLabel;
  timeLimitSeconds: number;
  isSample: boolean;
  translations: QuestionTranslation[];
}

export interface Quiz {
  id: string;
  title: string;
  participationCode: string;
  adminPin: string;
  prizeCount: number;
  /** このクイズ構成専用の言語定義（最大5） */
  languages: Language[];
  /** このクイズで使う言語（最大5・参加者が選ぶ） */
  quizLanguageCodes: string[];
  /** メインモニターに同時表示する言語（最大3・quizLanguageCodes の部分集合） */
  displayLanguageCodes: string[];
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  sessionId: string;
  name: string;
  affiliation: string;
  languageCode: string;
  joinedAt: string;
}

export interface Answer {
  id: string;
  sessionId: string;
  participantId: string;
  questionId: string;
  selected: ChoiceLabel | null;
  responseTimeSeconds: number;
  isCorrect: boolean;
  confirmedAt: string;
}

export type SessionPhase =
  | "lobby"
  | "sample"
  | "question"
  | "finished";

export interface QuizSession {
  id: string;
  quizId: string;
  phase: SessionPhase;
  currentQuestionIndex: number;
  questionStartedAt: string | null;
  createdAt: string;
  /** 各問題の直後に正答を表示してから次へ進む */
  revealAnswerAfterQuestion?: boolean;
  /** 現在の問題で正答表示中 */
  answerRevealed?: boolean;
  /** 開催中のみ保持（ワーカー間・再起動後の getQuiz 用） */
  quizSnapshot?: Quiz;
}

export interface RankingEntry {
  rank: number;
  participantId: string;
  name: string;
  affiliation: string;
  score: number;
  totalResponseTimeSeconds: number;
}

export interface AppStore {
  languages: Language[];
  /** 常駐カタログ（ビルトインサンプルのみ） */
  quizzes: Quiz[];
  /** 開催中のユーザー作クイズ（ディスクに一時保存・カタログ API には出さない） */
  runtimeQuizzes?: Quiz[];
  sessions: QuizSession[];
  participants: Participant[];
  answers: Answer[];
}

export interface QuestionView {
  id: string;
  text: string;
  choiceA: string;
  choiceB: string;
  choiceC: string;
  choiceD: string;
  explanation: string;
  timeLimitSeconds: number;
  isSample: boolean;
  order: number;
}
