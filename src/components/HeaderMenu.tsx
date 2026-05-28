"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { useTheme } from "@/components/ThemeProvider";
import type { MainTheme } from "@/lib/theme";

const INFO_LINKS = [
  { href: "/help", labelKey: "nav.help" },
  { href: "/contact", labelKey: "nav.contact" },
  { href: "/requirements", labelKey: "nav.requirements" },
  { href: "/about", labelKey: "nav.about" },
  { href: "/changelog", labelKey: "nav.changelog" },
] as const;

const LEGAL_LINKS = [
  { href: "/legal/terms", labelKey: "nav.terms" },
  { href: "/legal/privacy", labelKey: "nav.privacy" },
] as const;

export function HeaderMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const { t } = useLocale();

  const themeLabels: Record<MainTheme, string> = {
    light: t("common.themeLight"),
    dark: t("common.themeDark"),
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="relative z-50" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="menu-trigger flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-bold transition md:px-3 md:py-2 md:text-base"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={t("common.openMenu")}
      >
        <span className="flex flex-col gap-0.5" aria-hidden>
          <span className="block h-0.5 w-4 rounded bg-amber-500 md:w-5" />
          <span className="block h-0.5 w-4 rounded bg-amber-500 md:w-5" />
          <span className="block h-0.5 w-4 rounded bg-amber-500 md:w-5" />
        </span>
        <span className="hidden sm:inline">{t("common.menu")}</span>
      </button>

      {open && (
        <nav
          className="menu-dropdown absolute right-0 top-full z-[100] mt-2 min-w-[14rem] rounded-xl py-1 shadow-lg"
          role="menu"
        >
          <div className="border-b border-slate-200 px-3 py-2">
            <p className="text-xs font-semibold text-slate-500">{t("common.screenColor")}</p>
            <div className="mt-2 flex gap-1">
              {(["light", "dark"] as const).map((th) => (
                <button
                  key={th}
                  type="button"
                  role="menuitem"
                  onClick={() => setTheme(th)}
                  className={`theme-switch-btn flex-1 rounded-lg px-2 py-1.5 text-xs font-bold transition md:text-sm ${
                    theme === th ? "is-active" : "hover:bg-slate-100"
                  }`}
                >
                  {themeLabels[th]}
                </button>
              ))}
            </div>
          </div>

          <p className="px-4 pb-1 pt-2 text-[10px] font-bold uppercase text-slate-400">
            {t("nav.menuSupport")}
          </p>
          {INFO_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={close}
              className="menu-link block px-4 py-2 text-sm font-semibold transition md:text-base"
            >
              {t(item.labelKey)}
            </Link>
          ))}

          <p className="mt-1 border-t border-slate-100 px-4 pb-1 pt-2 text-[10px] font-bold uppercase text-slate-400">
            {t("nav.menuLegal")}
          </p>
          {LEGAL_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={close}
              className="menu-link block px-4 py-2 text-sm font-semibold transition md:text-base"
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
