"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { api, type SessionSummary } from "@/lib/api-client";
import { resolveQuizPayloadForSession } from "@/lib/quiz-payload-client";

interface SessionDropdownProps {
  currentSessionId: string;
  quizId?: string;
  quizTitle?: string;
  tone?: "light" | "dark";
}

export function SessionDropdown({
  currentSessionId,
  quizId,
  quizTitle,
  tone = "light",
}: SessionDropdownProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const { sessions: list } = await api.listSessions();
      setSessions(list);
      return list;
    } catch {
      setSessions([]);
      return [];
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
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

  const current = sessions.find((s) => s.id === currentSessionId);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm(t("host.deleteSessionConfirm"))) return;
    setDeletingId(id);
    try {
      await api.deleteSession(id);
      const list = await load();
      if (id === currentSessionId) {
        const next = list.find((s) => s.id !== id);
        if (next) {
          router.replace(`/host/${next.id}`);
        } else {
          router.replace("/admin/quiz");
        }
        return;
      }
      setOpen(true);
    } catch {
      window.alert(t("host.deleteSessionFailed"));
    } finally {
      setDeletingId(null);
    }
  };

  const handleNewSession = async () => {
    if (!quizId) return;
    setCreating(true);
    try {
      const quizPayload = resolveQuizPayloadForSession(quizId);
      const { session } = await api.createSession(quizId, quizPayload);
      router.push(`/host/${session.id}`);
      setOpen(false);
    } catch {
      window.alert(t("host.sessionFailed"));
    } finally {
      setCreating(false);
    }
  };

  const phaseLabel = (phase: SessionSummary["phase"]) =>
    ({
      lobby: t("host.phaseLobby"),
      sample: t("host.phaseSample"),
      question: t("host.phaseQuestion"),
      finished: t("host.phaseFinished"),
    })[phase];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left shadow-sm ${
          tone === "dark"
            ? "border-slate-500/50 bg-slate-900/60 hover:border-amber-400"
            : "border-slate-300 bg-white hover:border-amber-400"
        }`}
        aria-expanded={open}
      >
        <div className="min-w-0 flex-1">
          {tone !== "dark" && (
            <p className="text-[10px] font-bold uppercase text-slate-500">
              {t("host.currentSession")}
            </p>
          )}
          <p
            className={`truncate font-mono text-xs font-bold ${
              tone === "dark" ? "text-white" : "text-slate-900"
            }`}
          >
            {currentSessionId}
          </p>
          {(quizTitle || current) && (
            <p
              className={`truncate text-xs ${
                tone === "dark" ? "text-slate-300" : "text-slate-600"
              }`}
            >
              {quizTitle ?? current?.quizTitle} ·{" "}
              {current ? phaseLabel(current.phase) : "—"}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          ▼
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1 max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 text-slate-900 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
            <span className="text-xs font-bold text-slate-600">
              {t("host.sessionList")}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                className="text-xs text-amber-700 underline"
                onClick={() => load()}
              >
                {t("host.sessionRefresh")}
              </button>
              {quizId && (
                <button
                  type="button"
                  disabled={creating}
                  className="text-xs font-bold text-amber-700 disabled:opacity-50"
                  onClick={handleNewSession}
                >
                  {t("host.newSession")}
                </button>
              )}
            </div>
          </div>

          {sessions.length === 0 && (
            <p className="px-3 py-4 text-center text-sm text-slate-500">
              {t("host.noSessions")}
            </p>
          )}

          {sessions.map((s) => {
            const active = s.id === currentSessionId;
            return (
              <div
                key={s.id}
                className={`flex items-center gap-1 border-b border-slate-50 px-2 py-1 last:border-0 ${
                  active ? "bg-amber-50" : ""
                }`}
              >
                <button
                  type="button"
                  className="min-w-0 flex-1 rounded px-2 py-2 text-left hover:bg-amber-50/80"
                  onClick={() => {
                    router.push(`/host/${s.id}`);
                    setOpen(false);
                  }}
                >
                  <p className="truncate text-sm font-bold text-slate-900">
                    {s.quizTitle}
                  </p>
                  <p className="truncate font-mono text-[10px] text-slate-500">
                    {s.id}
                  </p>
                  <p className="text-xs text-slate-500">
                    {phaseLabel(s.phase)} · {s.participantCount}
                    {t("display.people")}
                  </p>
                </button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={deletingId === s.id}
                  onClick={(e) => handleDelete(e, s.id)}
                >
                  {t("common.delete")}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
