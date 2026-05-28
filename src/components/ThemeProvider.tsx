"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { MainTheme } from "@/lib/theme";
import { THEME_STORAGE_KEY, getStoredTheme } from "@/lib/theme";

interface ThemeContextValue {
  theme: MainTheme;
  setTheme: (theme: MainTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<MainTheme>("light");

  useEffect(() => {
    const stored = getStoredTheme();
    setThemeState(stored);
    document.documentElement.setAttribute("data-main-theme", stored);
  }, []);

  const setTheme = useCallback((next: MainTheme) => {
    setThemeState(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
    document.documentElement.setAttribute("data-main-theme", next);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
