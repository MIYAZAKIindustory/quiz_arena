"use client";

import Link from "next/link";
import { appConfig } from "@/config/appConfig";
import { useLocale } from "@/components/LocaleProvider";
import { Logo } from "./Logo";
import { HeaderLocaleSwitch } from "./HeaderLocaleSwitch";
import { HeaderMenu } from "./HeaderMenu";

interface HeaderProps {
  /** 画面名（司会者操作など）— タイトル直下に表示 */
  screenTitle?: string;
  /** アプリ名・ロゴのリンク先（既定: クイズ編集） */
  homeHref?: string;
  right?: React.ReactNode;
  className?: string;
  showMenu?: boolean;
  showLocaleSwitch?: boolean;
  compact?: boolean;
}

export function Header({
  screenTitle,
  homeHref = "/admin/quiz",
  right,
  className = "",
  showMenu = true,
  showLocaleSwitch = true,
  compact = false,
}: HeaderProps) {
  const { t } = useLocale();
  const homeLabel = t("nav.quizEdit");

  return (
    <header
      className={`app-header relative flex shrink-0 items-center justify-center overflow-visible ${
        compact
          ? "app-header--display min-h-[2.75rem] px-4 py-1.5"
          : "min-h-[4.25rem] px-14 py-2 md:min-h-[5rem] md:px-20 md:py-3"
      } ${className}`}
    >
      <Link
        href={homeHref}
        className="header-home-link absolute left-3 top-1/2 z-10 -translate-y-1/2 md:left-6"
        tabIndex={-1}
        aria-hidden
      >
        <Logo className="max-sm:max-w-[88px]" />
      </Link>

      <Link
        href={homeHref}
        className="header-home-link flex max-w-[min(100%,20rem)] flex-col items-center justify-center text-center md:max-w-none"
        aria-label={homeLabel}
      >
        <h1 className="header-title text-2xl font-bold tracking-wide md:text-4xl lg:text-5xl">
          {appConfig.appName}
        </h1>
        {screenTitle && (
          <p className="header-subtitle mt-0.5 text-xs font-medium md:text-sm">
            {screenTitle}
          </p>
        )}
      </Link>

      <div className="absolute right-3 top-1/2 z-50 flex -translate-y-1/2 items-center gap-1.5 md:right-6">
        {right}
        {showLocaleSwitch ? <HeaderLocaleSwitch /> : null}
        {showMenu ? <HeaderMenu /> : null}
      </div>
    </header>
  );
}
