"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { useClientQuizStore } from "@/hooks/useClientQuizStore";
import { downloadExportPackage } from "@/lib/storage/client-persist";
import { normalizeQuiz } from "@/lib/quiz-normalize";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";
import { CreateQuizDialog } from "@/features/quiz/CreateQuizDialog";
import { DeleteQuizDialog } from "@/features/quiz/DeleteQuizDialog";
import { ImportQuizDialog } from "@/features/quiz/ImportQuizDialog";
import { QuizConfigBar } from "@/features/quiz/QuizConfigBar";
import { OnlineAccessBanner } from "@/components/OnlineAccessBanner";
import { QuizEditor } from "@/features/quiz/QuizEditor";
import type { Quiz } from "@/types";

export default function AdminQuizPage() {
  const { t } = useLocale();
  const {
    quizzes,
    ready,
    upsertQuiz,
    createQuiz,
    deleteQuiz,
    replaceAll,
  } = useClientQuizStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [message, setMessage] = useState("");

  const selectedQuiz = quizzes.find((q) => q.id === selectedId) ?? null;

  useEffect(() => {
    if (!ready) return;
    if (!selectedId && quizzes[0]) {
      setSelectedId(quizzes[0].id);
    } else if (selectedId && !quizzes.find((q) => q.id === selectedId)) {
      setSelectedId(quizzes[0]?.id ?? null);
    }
  }, [ready, quizzes, selectedId]);

  const handleCreateSubmit = (title: string) => {
    const quiz = createQuiz(title);
    setSelectedId(quiz.id);
    setCreateOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!selectedQuiz || quizzes.length <= 1) return;
    const remaining = quizzes.filter((q) => q.id !== selectedQuiz.id);
    deleteQuiz(selectedQuiz.id);
    setDeleteOpen(false);
    setSelectedId(remaining[0]?.id ?? null);
  };

  const handleImport = (imported: Quiz[]) => {
    replaceAll(imported);
    setSelectedId(imported[0]?.id ?? null);
    setImportOpen(false);
    setMessage(t("quiz.importSuccess"));
  };

  const persistQuiz = async (quiz: Quiz): Promise<Quiz> => {
    const saved = normalizeQuiz({
      ...quiz,
      updatedAt: new Date().toISOString(),
    });
    upsertQuiz(saved);
    return saved;
  };

  const startHostSession = async (quiz: Quiz) => {
    const saved = await persistQuiz(quiz);
    try {
      const { session } = await api.createSession(saved.id, saved);
      window.open(`/host/${session.id}`, "_blank", "noopener,noreferrer");
    } catch {
      throw new Error(t("quiz.needLocalServer"));
    }
  };

  if (!ready) {
    return (
      <div className="theme-main theme-accent-title flex min-h-screen items-center justify-center font-medium">
        {t("common.loading")}
      </div>
    );
  }

  if (!selectedQuiz) {
    return (
      <PageLayout screenTitle={t("quiz.editTitle")}>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
          <p className="text-red-500">{t("admin.noQuiz")}</p>
          <Button onClick={() => setCreateOpen(true)}>
            {t("host.createQuizConfig")}
          </Button>
        </div>
        <CreateQuizDialog
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreateSubmit}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      screenTitle={t("quiz.editTitle")}
      mainClassName="!flex !min-h-0 !flex-col !overflow-hidden !p-0"
      belowHeader={
        <>
          <QuizConfigBar
            quizzes={quizzes}
            selectedId={selectedQuiz.id}
            onSelect={setSelectedId}
            onCreate={() => setCreateOpen(true)}
            onDelete={() => setDeleteOpen(true)}
            onExport={() =>
              downloadExportPackage(quizzes, selectedQuiz.title)
            }
            onImport={() => setImportOpen(true)}
            canDelete={quizzes.length > 1}
          />
          {message && (
            <p className="bg-emerald-50 px-4 py-2 text-center text-sm text-emerald-800">
              {message}
            </p>
          )}
          <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 md:px-4">
            <OnlineAccessBanner compact />
          </div>
        </>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <QuizEditor
          key={selectedQuiz.id}
          initialQuiz={selectedQuiz}
          onPersist={persistQuiz}
          onStartHost={startHostSession}
          onSaved={(q) => upsertQuiz(q)}
        />
      </div>
      <CreateQuizDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateSubmit}
      />
      <DeleteQuizDialog
        open={deleteOpen}
        quizTitle={selectedQuiz.title}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
      <ImportQuizDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
      />
    </PageLayout>
  );
}
