"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { api } from "@/lib/api-client";
import { resolveQuizPayloadForSession } from "@/lib/quiz-payload-client";
import {
  createEmptyQuiz,
  loadClientStore,
  saveClientStore,
} from "@/lib/storage/client-persist";
import { CreateQuizDialog } from "@/features/quiz/CreateQuizDialog";
import type { Quiz } from "@/types";

interface QuizConfigDropdownProps {
  currentQuizId?: string;
  currentQuizTitle?: string;
  currentSessionId?: string;
  tone?: "light" | "dark";
}

export function QuizConfigDropdown({
  currentQuizId,
  currentQuizTitle,
  currentSessionId,
  tone = "light",
}: QuizConfigDropdownProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [busy, setBusy] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    setQuizzes(loadClientStore().quizzes);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const startWithQuiz = async (quizId: string) => {
    if (quizId === currentQuizId && currentSessionId) return;
    setBusy(true);
    try {
      const quizPayload = resolveQuizPayloadForSession(quizId);
      const { session } = await api.createSession(quizId, quizPayload);
      router.push(`/host/${session.id}`);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateSubmit = async (title: string) => {
    setBusy(true);
    try {
      const quiz = createEmptyQuiz(title);
      const store = loadClientStore();
      saveClientStore({ quizzes: [...store.quizzes, quiz] });
      load();
      setCreateOpen(false);
      setOpen(false);
      await startWithQuiz(quiz.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left disabled:opacity-50 ${
          tone === "dark"
            ? "border-amber-500/40 bg-slate-900/60 hover:border-amber-400"
            : "border-amber-300 bg-amber-50 hover:border-amber-500"
        }`}
        aria-expanded={open}
      >
        <div className="min-w-0 flex-1">
          <p
            className={`text-[10px] font-bold uppercase ${
              tone === "dark" ? "text-amber-200/90" : "text-amber-800"
            }`}
          >
            {t("host.quizConfig")}
          </p>
          <p
            className={`truncate text-sm font-bold ${
              tone === "dark" ? "text-white" : "text-slate-900"
            }`}
          >
            {currentQuizTitle ?? t("host.noQuizSelected")}
          </p>
        </div>
        <span
          className={`shrink-0 transition ${open ? "rotate-180" : ""} ${
            tone === "dark" ? "text-amber-300" : "text-amber-700"
          }`}
          aria-hidden
        >
          ▼
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 text-slate-900 shadow-lg">
          <div className="border-b border-slate-100 px-3 py-2">
            <button
              type="button"
              className="text-xs font-bold text-amber-700"
              onClick={() => {
                setCreateOpen(true);
                setOpen(false);
              }}
            >
              + {t("host.createQuizConfig")}
            </button>
            <Link
              href="/admin/quiz"
              className="ml-3 text-xs text-slate-600 underline"
              onClick={() => setOpen(false)}
            >
              {t("host.editQuizConfigs")}
            </Link>
          </div>
          {quizzes.map((q) => (
            <button
              key={q.id}
              type="button"
              className={`block w-full px-3 py-2 text-left hover:bg-amber-50 ${
                q.id === currentQuizId ? "bg-amber-100 font-bold" : ""
              }`}
              onClick={() => startWithQuiz(q.id)}
            >
              <p className="truncate text-sm text-slate-900">{q.title}</p>
              <p className="text-[10px] text-slate-500">
                {(q.displayLanguageCodes ?? []).join(" · ")}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
    <CreateQuizDialog
      open={createOpen}
      busy={busy}
      onClose={() => setCreateOpen(false)}
      onSubmit={handleCreateSubmit}
    />
    </>
  );
}
