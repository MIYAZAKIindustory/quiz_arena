"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { emptyTranslation } from "@/lib/questions";
import { MAX_DISPLAY_LANGUAGES, MAX_QUIZ_LANGUAGES } from "@/config/languageConfig";
import {
  normalizeDisplayLanguages,
  normalizeQuiz,
  normalizeQuizLanguageCodes,
  quizContentFingerprint,
} from "@/lib/quiz-normalize";
import type { Language, Question, Quiz } from "@/types";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { DeleteQuestionDialog } from "./DeleteQuestionDialog";
import { QuizBasicSettingsModal } from "./QuizBasicSettingsModal";
import { QuestionEditorRail } from "./QuestionEditorRail";
import { QuestionMultiLangEditor } from "./QuestionMultiLangEditor";
import type { TranslationFillStatus } from "./translationStatus";

function makeId() {
  return crypto.randomUUID();
}

const AUTO_SAVE_CHECK_MS = 5000;

interface QuizEditorProps {
  initialQuiz: Quiz;
  onSaved: (quiz: Quiz) => void;
  onPersist: (quiz: Quiz) => Promise<Quiz>;
  onStartHost: (quiz: Quiz) => Promise<void>;
}

export function QuizEditor({
  initialQuiz,
  onSaved,
  onPersist,
  onStartHost,
}: QuizEditorProps) {
  const { t } = useLocale();
  const [quiz, setQuiz] = useState<Quiz>(() => normalizeQuiz(initialQuiz));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [deleteQuestionId, setDeleteQuestionId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [message, setMessage] = useState("");
  const [autoSaveStatus, setAutoSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const quizRef = useRef(quiz);
  const lastPersistedRef = useRef(quizContentFingerprint(initialQuiz));
  const onPersistRef = useRef(onPersist);
  const onSavedRef = useRef(onSaved);
  const savingRef = useRef(false);

  quizRef.current = quiz;
  onPersistRef.current = onPersist;
  onSavedRef.current = onSaved;

  const sortedQuestions = useMemo(
    () =>
      [...quiz.questions].sort((a, b) => {
        if (a.isSample !== b.isSample) return a.isSample ? -1 : 1;
        return a.order - b.order;
      }),
    [quiz.questions]
  );

  useEffect(() => {
    const normalized = normalizeQuiz(initialQuiz);
    setQuiz(normalized);
    setSelectedId(null);
    lastPersistedRef.current = quizContentFingerprint(normalized);
    setAutoSaveStatus("idle");
  }, [initialQuiz.id]);

  useEffect(() => {
    const tick = () => {
      if (savingRef.current) return;
      const fingerprint = quizContentFingerprint(quizRef.current);
      if (fingerprint === lastPersistedRef.current) return;

      void (async () => {
        savingRef.current = true;
        setAutoSaveStatus("saving");
        try {
          const saved = await onPersistRef.current(quizRef.current);
          lastPersistedRef.current = quizContentFingerprint(saved);
          onSavedRef.current(saved);
          setAutoSaveStatus("saved");
        } catch {
          setAutoSaveStatus("error");
        } finally {
          savingRef.current = false;
        }
      })();
    };

    const id = window.setInterval(tick, AUTO_SAVE_CHECK_MS);
    return () => window.clearInterval(id);
  }, [initialQuiz.id]);

  useEffect(() => {
    if (autoSaveStatus !== "saved") return;
    const id = window.setTimeout(() => setAutoSaveStatus("idle"), 2000);
    return () => window.clearTimeout(id);
  }, [autoSaveStatus]);

  const quizLanguages = quiz.languages ?? [];
  const languageCodes = useMemo(
    () => quizLanguages.map((l) => l.code),
    [quizLanguages]
  );

  useEffect(() => {
    if (!selectedId && sortedQuestions[0]) {
      setSelectedId(sortedQuestions[0].id);
    }
  }, [selectedId, sortedQuestions]);

  const selectedQuestion = sortedQuestions.find((q) => q.id === selectedId);

  const statusLabels: Record<TranslationFillStatus, string> = {
    complete: t("quiz.statusComplete"),
    partial: t("quiz.statusPartial"),
    empty: t("quiz.statusEmpty"),
  };

  const updateQuestion = (qId: string, patch: Partial<Question>) => {
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === qId ? { ...q, ...patch } : q
      ),
    }));
  };

  const updateTranslation = (
    qId: string,
    langCode: string,
    field: string,
    value: string
  ) => {
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => {
        if (q.id !== qId) return q;
        const existing = q.translations.find(
          (item) => item.languageCode === langCode
        );
        if (existing) {
          return {
            ...q,
            translations: q.translations.map((item) =>
              item.languageCode === langCode
                ? { ...item, [field]: value }
                : item
            ),
          };
        }
        return {
          ...q,
          translations: [
            ...q.translations,
            { ...emptyTranslation(langCode), [field]: value },
          ],
        };
      }),
    }));
  };

  const hasSample = quiz.questions.some((q) => q.isSample);

  const addQuestion = (isSample: boolean) => {
    if (isSample && quiz.questions.some((q) => q.isSample)) {
      setMessage(t("quiz.sampleAlreadyExists"));
      return;
    }
    setMessage("");
    const regularCount = quiz.questions.filter((q) => !q.isSample).length;
    const newQ: Question = {
      id: makeId(),
      order: isSample ? 0 : regularCount + 1,
      correctAnswer: "A",
      timeLimitSeconds: 30,
      isSample,
      translations: (quiz.quizLanguageCodes ?? languageCodes).map((code) =>
        emptyTranslation(code)
      ),
    };
    setQuiz((prev) => ({
      ...prev,
      questions: [...prev.questions, newQ],
    }));
    setSelectedId(newQ.id);
  };

  const removeQuestion = (qId: string) => {
    const idx = sortedQuestions.findIndex((q) => q.id === qId);
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== qId),
    }));
    const next = sortedQuestions.filter((q) => q.id !== qId);
    if (next.length > 0) {
      setSelectedId(next[Math.min(idx, next.length - 1)]?.id ?? null);
    } else {
      setSelectedId(null);
    }
  };

  const handleStartHost = async () => {
    setStarting(true);
    setMessage("");
    try {
      const savedQuiz = await onPersist(quiz);
      lastPersistedRef.current = quizContentFingerprint(savedQuiz);
      onSaved(savedQuiz);
      setAutoSaveStatus("saved");
      await onStartHost(savedQuiz);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t("quiz.startFailed"));
    } finally {
      setStarting(false);
    }
  };

  const quizLangs = quiz.quizLanguageCodes ?? [];
  const displayLangs = quiz.displayLanguageCodes ?? [];

  const toggleQuizLanguage = (code: string) => {
    setQuiz((prev) => {
      const cur = prev.quizLanguageCodes ?? [];
      let nextQuizLangs: string[];
      if (cur.includes(code)) {
        if (cur.length <= 1) return prev;
        nextQuizLangs = normalizeQuizLanguageCodes(
          cur.filter((c) => c !== code),
          languageCodes
        );
      } else {
        if (cur.length >= MAX_QUIZ_LANGUAGES) return prev;
        nextQuizLangs = normalizeQuizLanguageCodes(
          [...cur, code],
          languageCodes
        );
      }
      const nextDisplay = normalizeDisplayLanguages(
        (prev.displayLanguageCodes ?? []).filter((c) =>
          nextQuizLangs.includes(c)
        ),
        nextQuizLangs
      );
      const questions = prev.questions.map((q) => {
        if (!nextQuizLangs.includes(code)) {
          return {
            ...q,
            translations: q.translations.filter(
              (t) => t.languageCode !== code
            ),
          };
        }
        if (
          !cur.includes(code) &&
          !q.translations.some((t) => t.languageCode === code)
        ) {
          return {
            ...q,
            translations: [...q.translations, emptyTranslation(code)],
          };
        }
        return q;
      });
      return normalizeQuiz({
        ...prev,
        quizLanguageCodes: nextQuizLangs,
        displayLanguageCodes: nextDisplay,
        questions,
      });
    });
  };

  const updateQuizLanguages = (languages: Language[]) => {
    setQuiz((prev) => {
      const prevCodes = new Set((prev.languages ?? []).map((l) => l.code));
      const nextCodes = languages.map((l) => l.code);
      const added = nextCodes.filter((c) => !prevCodes.has(c));

      let quizLanguageCodes = [...(prev.quizLanguageCodes ?? [])];
      for (const code of added) {
        if (
          !quizLanguageCodes.includes(code) &&
          quizLanguageCodes.length < MAX_QUIZ_LANGUAGES
        ) {
          quizLanguageCodes.push(code);
        }
      }
      const codeSet = new Set(nextCodes);
      quizLanguageCodes = quizLanguageCodes.filter((c) => codeSet.has(c));

      let displayLanguageCodes = (prev.displayLanguageCodes ?? []).filter((c) =>
        codeSet.has(c)
      );
      for (const code of added) {
        if (
          displayLanguageCodes.length < MAX_DISPLAY_LANGUAGES &&
          !displayLanguageCodes.includes(code)
        ) {
          displayLanguageCodes.push(code);
        }
      }
      displayLanguageCodes = normalizeDisplayLanguages(
        displayLanguageCodes,
        quizLanguageCodes
      );

      const removed = (prev.quizLanguageCodes ?? []).filter(
        (c) => !codeSet.has(c)
      );
      const questions = prev.questions.map((q) => {
        let translations = q.translations.filter(
          (tr) => !removed.includes(tr.languageCode)
        );
        for (const code of nextCodes) {
          if (!translations.some((tr) => tr.languageCode === code)) {
            translations = [...translations, emptyTranslation(code)];
          }
        }
        return { ...q, translations };
      });

      return normalizeQuiz({
        ...prev,
        languages,
        quizLanguageCodes,
        displayLanguageCodes,
        questions,
      });
    });
  };

  const toggleDisplayLanguage = (code: string) => {
    setQuiz((prev) => {
      const cur = prev.displayLanguageCodes ?? [];
      if (cur.includes(code)) {
        const next = cur.filter((c) => c !== code);
        return {
          ...prev,
          displayLanguageCodes: normalizeDisplayLanguages(
            next.length ? next : [code]
          ),
        };
      }
      if (cur.length >= MAX_DISPLAY_LANGUAGES) return prev;
      return {
        ...prev,
        displayLanguageCodes: normalizeDisplayLanguages([...cur, code]),
      };
    });
  };

  const questionLabelFor = (q: Question) =>
    q.isSample
      ? t("quiz.sampleQuestion")
      : `${t("quiz.question")} ${
          sortedQuestions.filter((x) => !x.isSample).indexOf(q) + 1
        }`;

  const deleteTarget = deleteQuestionId
    ? sortedQuestions.find((q) => q.id === deleteQuestionId)
    : null;

  const editorLabels = {
    timeLimit: t("quiz.timeLimit"),
    correctAnswer: t("quiz.correctAnswer"),
    order: t("quiz.order"),
    questionText: t("quiz.questionText"),
    choice: t("quiz.choice"),
    explanation: t("quiz.explanation"),
    delete: t("common.delete"),
    notScored: t("quiz.notScored"),
    moveLangLeft: t("quiz.moveLangLeft"),
    moveLangRight: t("quiz.moveLangRight"),
    displayLangOrder: t("quiz.displayLangOrder"),
  };

  return (
    <>
      <div className="flex h-full min-h-0 flex-col p-4 md:p-6">
        <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-4">
          <div className="shrink-0 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setSettingsOpen(true)}
                >
                  ⚙ {t("quiz.basicSettings")}
                </Button>
                {autoSaveStatus !== "idle" && (
                  <span
                    className={`text-sm font-medium ${
                      autoSaveStatus === "error"
                        ? "text-red-600"
                        : autoSaveStatus === "saving"
                          ? "text-amber-600"
                          : "text-emerald-600"
                    }`}
                    aria-live="polite"
                  >
                    {autoSaveStatus === "saving" && t("quiz.autoSaving")}
                    {autoSaveStatus === "saved" && t("quiz.autoSaved")}
                    {autoSaveStatus === "error" && t("quiz.autoSaveFailed")}
                  </span>
                )}
                {message && (
                  <span className="theme-accent-title font-medium">{message}</span>
                )}
              </div>
              <Button
                variant="primary"
                className="w-full shrink-0 !bg-emerald-600 !shadow-emerald-600/30 hover:!bg-emerald-500 sm:w-auto"
                disabled={autoSaveStatus === "saving" || starting}
                onClick={handleStartHost}
              >
                {starting ? t("quiz.starting") : t("quiz.startThisQuiz")}
              </Button>
            </div>

            <QuestionEditorRail
              title={t("quiz.questionList")}
              questions={sortedQuestions}
              languages={quizLanguages}
              selectedId={selectedId}
              onSelect={setSelectedId}
              sampleLabel={t("host.stepSample")}
              addSampleLabel={t("quiz.addSample")}
              addQuestionLabel={t("quiz.addQuestion")}
              hasSample={hasSample}
              onAddSample={() => addQuestion(true)}
              onAddQuestion={() => addQuestion(false)}
              statusLabels={statusLabels}
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          {selectedQuestion ? (
            <QuestionMultiLangEditor
              question={selectedQuestion}
              questionLabel={questionLabelFor(selectedQuestion)}
              languages={quizLanguages}
              quizLanguageCodes={quizLangs}
              displayLanguageCodes={displayLangs}
              onReorderDisplayLanguages={(codes) =>
                setQuiz((prev) => ({
                  ...prev,
                  displayLanguageCodes: normalizeDisplayLanguages(codes),
                }))
              }
              onUpdateQuestion={(patch) =>
                updateQuestion(selectedQuestion.id, patch)
              }
              onUpdateTranslation={(langCode, field, value) =>
                updateTranslation(selectedQuestion.id, langCode, field, value)
              }
              onDelete={() => setDeleteQuestionId(selectedQuestion.id)}
              labels={editorLabels}
            />
          ) : (
            <div className="theme-panel flex min-h-[12rem] items-center justify-center rounded-xl p-8">
              <p className="theme-muted text-center">{t("quiz.selectQuestionHint")}</p>
            </div>
          )}
          </div>
        </div>
      </div>

      <QuizBasicSettingsModal
        quiz={quiz}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onChange={(next) => setQuiz(normalizeQuiz(next))}
        onLanguagesChange={updateQuizLanguages}
        onToggleQuizLanguage={toggleQuizLanguage}
        onToggleDisplayLanguage={toggleDisplayLanguage}
      />

      <DeleteQuestionDialog
        open={!!deleteTarget}
        questionLabel={
          deleteTarget ? questionLabelFor(deleteTarget) : ""
        }
        onClose={() => setDeleteQuestionId(null)}
        onConfirm={() => {
          if (deleteTarget) removeQuestion(deleteTarget.id);
          setDeleteQuestionId(null);
        }}
      />
    </>
  );
}
