"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { translate } from "@/i18n/messages";
import type { UiLocale } from "@/lib/ui-locale";
import {
  UI_LOCALE_STORAGE_KEY,
  getDefaultUiLocale,
  getStoredUiLocale,
  htmlLangForUiLocale,
} from "@/lib/ui-locale";

interface LocaleContextValue {
  locale: UiLocale;
  setLocale: (locale: UiLocale) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: getDefaultUiLocale(),
  setLocale: () => {},
  t: (key) => key,
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<UiLocale>(getDefaultUiLocale);

  useEffect(() => {
    const stored = getStoredUiLocale();
    setLocaleState(stored);
    document.documentElement.lang = htmlLangForUiLocale(stored);
  }, []);

  const setLocale = useCallback((next: UiLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(UI_LOCALE_STORAGE_KEY, next);
    } catch {
      /* プライベートブラウズ等 */
    }
    document.documentElement.lang = htmlLangForUiLocale(next);
  }, []);

  const t = useCallback(
    (key: string) => translate(locale, key),
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
