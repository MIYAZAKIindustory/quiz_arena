"use client";

import { Header } from "./Header";

interface PageLayoutProps {
  screenTitle?: string;
  right?: React.ReactNode;
  showMenu?: boolean;
  showLocaleSwitch?: boolean;
  compactHeader?: boolean;
  /** タイトルヘッダー直下に固定表示する補助バー（クイズ構成選択など） */
  belowHeader?: React.ReactNode;
  children: React.ReactNode;
  mainClassName?: string;
}

export function PageLayout({
  screenTitle,
  right,
  showMenu = true,
  showLocaleSwitch = true,
  compactHeader = false,
  belowHeader,
  children,
  mainClassName = "",
}: PageLayoutProps) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <div className="z-50 shrink-0 bg-white shadow-sm">
        <Header
          screenTitle={screenTitle}
          right={right}
          showMenu={showMenu}
          showLocaleSwitch={showLocaleSwitch}
          compact={compactHeader}
        />
        {belowHeader}
      </div>
      <main
        className={`theme-main min-h-0 flex-1 overflow-y-auto overflow-x-hidden ${mainClassName}`}
      >
        {children}
      </main>
    </div>
  );
}
