"use client";

import { useCallback, useRef, useState } from "react";
import { ParticipantSync } from "@/features/participant/ParticipantSync";
import { translate } from "@/i18n/messages";
import { api } from "@/lib/api-client";
import { measureResponseTimeSeconds } from "@/lib/response-time";
import type { SessionLivePayload } from "@/lib/session-live-types";
import type { UiLocale } from "@/lib/ui-locale";
import type { ChoiceLabel, QuestionView } from "@/types";

const CHOICE_LABELS: ChoiceLabel[] = ["A", "B", "C", "D"];

interface ParticipantAnswerFormProps {
  baseUrl: string;
  sessionId: string;
  participantId: string;
  ui: UiLocale;
  view: QuestionView;
  questionShownAtMs: number;
  initialLiveKey: string;
}

export function ParticipantAnswerForm({
  baseUrl,
  sessionId,
  participantId,
  ui,
  view,
  questionShownAtMs,
  initialLiveKey,
}: ParticipantAnswerFormProps) {
  const t = (key: string) => translate(ui, key);
  const [selected, setSelected] = useState<ChoiceLabel | null>(null);
  const selectedRef = useRef<ChoiceLabel | null>(null);
  const questionIdRef = useRef(view.id);
  const questionShownAtRef = useRef(questionShownAtMs);
  const timeLimitRef = useRef(view.timeLimitSeconds);

  questionIdRef.current = view.id;
  questionShownAtRef.current = questionShownAtMs;
  timeLimitRef.current = view.timeLimitSeconds;

  const updateSelected = (choice: ChoiceLabel) => {
    selectedRef.current = choice;
    setSelected(choice);
  };

  const submitPendingAnswer = useCallback(async () => {
    const choice = selectedRef.current;
    const questionId = questionIdRef.current;
    if (!choice) return;

    const responseTimeSeconds = measureResponseTimeSeconds(
      questionShownAtRef.current,
      timeLimitRef.current
    );

    await api.submitAnswer(sessionId, {
      participantId,
      questionId,
      selected: choice,
      responseTimeSeconds,
    });
    selectedRef.current = null;
    setSelected(null);
  }, [sessionId, participantId]);

  const onLiveChange = useCallback(
    async (payload: SessionLivePayload) => {
      const currentQuestionId = questionIdRef.current;
      const hostMovedOn =
        payload.questionId !== currentQuestionId ||
        (payload.phase !== "sample" && payload.phase !== "question");

      if (payload.answerRevealed && selectedRef.current) {
        await submitPendingAnswer();
        return;
      }

      if (!hostMovedOn) return;

      if (selectedRef.current) {
        await submitPendingAnswer();
      }
    },
    [submitPendingAnswer]
  );

  return (
    <>
      <ParticipantSync
        sessionId={sessionId}
        enabled
        initialKey={initialLiveKey}
        onLiveChange={onLiveChange}
      />

      <form
        method="post"
        action={`${baseUrl}/api/session/${sessionId}/answer-redirect`}
        className="flex min-h-0 flex-1 flex-col"
      >
        <input type="hidden" name="ui" value={ui} />
        <input type="hidden" name="participantId" value={participantId} />
        <input type="hidden" name="questionId" value={view.id} />
        <input
          type="hidden"
          name="questionShownAtMs"
          value={String(questionShownAtMs)}
        />

        <div className="shrink-0 space-y-2 border-b border-slate-100 bg-white px-4 py-2">
          {view.isSample && (
            <p className="rounded-lg bg-amber-100 px-3 py-1.5 text-center text-xs font-medium text-amber-900">
              {t("participant.sampleNote")}
            </p>
          )}
          {view.timeLimitSeconds > 0 && (
            <p className="text-center text-sm font-medium text-slate-600">
              {view.timeLimitSeconds}
              {t("common.seconds")}
            </p>
          )}
        </div>

        <div className="theme-main min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
          <div className="space-y-4 pb-4">
            <p className="text-lg font-bold leading-relaxed text-slate-900">
              {view.text}
            </p>

            <div className="space-y-2">
              {CHOICE_LABELS.map((label) => {
                const text = view[`choice${label}` as keyof typeof view] as string;
                const checked = selected === label;
                return (
                  <label
                    key={label}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 bg-white p-4 shadow-sm has-[:checked]:border-amber-500 ${
                      checked ? "border-amber-500" : "border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="selected"
                      value={label}
                      checked={checked}
                      onChange={() => updateSelected(label)}
                      className="mt-1 h-5 w-5 shrink-0 accent-amber-500"
                    />
                    <span className="flex gap-2 text-base leading-snug text-slate-900">
                      <span className="font-bold text-amber-600">{label}.</span>
                      <span>{text}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="submit"
            disabled={!selected}
            className="w-full min-h-[52px] rounded-lg bg-amber-500 px-6 py-3 text-lg font-bold text-slate-950 shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("common.confirm")}
          </button>
        </div>
      </form>
    </>
  );
}
