"use client";

import { useState } from "react";
import { api } from "@/lib/api-client";
import { MAX_QUIZ_LANGUAGES } from "@/config/languageConfig";
import type { Language } from "@/types";
import { useLocale } from "@/components/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { PageLayout } from "@/components/PageLayout";

function makeId() {
  return crypto.randomUUID();
}

interface LanguageManagerProps {
  initialLanguages: Language[];
}

export function LanguageManager({ initialLanguages }: LanguageManagerProps) {
  const { t } = useLocale();
  const [languages, setLanguages] = useState<Language[]>(initialLanguages);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const atLimit = languages.length >= MAX_QUIZ_LANGUAGES;

  const addLanguage = () => {
    if (atLimit) {
      setMessage(
        t("languages.maxReached").replace("{max}", String(MAX_QUIZ_LANGUAGES))
      );
      return;
    }
    setLanguages([...languages, { id: makeId(), code: "", name: "" }]);
    setMessage("");
  };

  const update = (id: string, field: "code" | "name", value: string) => {
    setLanguages(
      languages.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  };

  const remove = (id: string) => {
    setLanguages(languages.filter((l) => l.id !== id));
    setMessage("");
  };

  const handleSave = async () => {
    const invalid = languages.some((l) => !l.code.trim() || !l.name.trim());
    if (invalid) {
      setMessage(t("languages.codeRequired"));
      return;
    }
    const codes = languages.map((l) => l.code.trim());
    if (new Set(codes).size !== codes.length) {
      setMessage(t("languages.codeDuplicate"));
      return;
    }
    if (languages.length > MAX_QUIZ_LANGUAGES) {
      setMessage(
        t("languages.maxReached").replace("{max}", String(MAX_QUIZ_LANGUAGES))
      );
      return;
    }

    setSaving(true);
    try {
      const { languages: saved } = await api.saveLanguages(
        languages.map((l) => ({
          ...l,
          code: l.code.trim(),
          name: l.name.trim(),
        }))
      );
      setLanguages(saved);
      setMessage(t("common.saved"));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t("languages.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout screenTitle={t("languages.title")}>
      <div className="flex-1 p-4 md:p-6">
        <div className="mx-auto max-w-2xl space-y-4">
          <p className="theme-muted text-sm">{t("languages.subtitle")}</p>
          <p className="text-sm font-medium text-amber-800">
            {t("languages.countLabel")
              .replace("{count}", String(languages.length))
              .replace("{max}", String(MAX_QUIZ_LANGUAGES))}
          </p>

          {languages.map((lang) => (
            <div
              key={lang.id}
              className="theme-panel flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-end"
            >
              <label className="flex-1">
                <span className="theme-muted text-xs">{t("languages.code")}</span>
                <input
                  className="theme-input mt-1 w-full rounded-lg px-3 py-2"
                  placeholder="ja"
                  value={lang.code}
                  onChange={(e) => update(lang.id, "code", e.target.value)}
                />
              </label>
              <label className="flex-1">
                <span className="theme-muted text-xs">{t("languages.displayName")}</span>
                <input
                  className="theme-input mt-1 w-full rounded-lg px-3 py-2"
                  placeholder="日本語"
                  value={lang.name}
                  onChange={(e) => update(lang.id, "name", e.target.value)}
                />
              </label>
              <Button variant="danger" size="sm" onClick={() => remove(lang.id)}>
                {t("common.delete")}
              </Button>
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={addLanguage} disabled={atLimit}>
              {t("languages.add")}
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
            {message && (
              <span className="self-center font-medium text-amber-600">{message}</span>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
