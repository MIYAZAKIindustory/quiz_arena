"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DISPLAY_LANG_GUIDE_KEY,
  DISPLAY_SETTINGS_EVENT,
  getDisplayLangGuideEnabled,
  setDisplayLangGuideEnabled,
} from "@/lib/display-settings";

/** メインモニターの言語説明 ON/OFF（司会・モニター間で storage イベント同期） */
export function useDisplayLangGuide() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(getDisplayLangGuideEnabled());

    const refresh = () => setEnabled(getDisplayLangGuideEnabled());
    const onStorage = (e: StorageEvent) => {
      if (e.key === DISPLAY_LANG_GUIDE_KEY || e.key === null) refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(DISPLAY_SETTINGS_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(DISPLAY_SETTINGS_EVENT, refresh);
    };
  }, []);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      setDisplayLangGuideEnabled(next);
      return next;
    });
  }, []);

  const set = useCallback((next: boolean) => {
    setDisplayLangGuideEnabled(next);
    setEnabled(next);
  }, []);

  return { enabled, toggle, set };
}
