"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { parseUiLocale } from "@/lib/ui-locale";

/** URL の ?ui= を Client の表示言語に同期（参加後の画面用） */
export function UiLocaleFromUrl() {
  const searchParams = useSearchParams();
  const { setLocale } = useLocale();

  useEffect(() => {
    const ui = parseUiLocale(searchParams.get("ui"));
    setLocale(ui);
  }, [searchParams, setLocale]);

  return null;
}
