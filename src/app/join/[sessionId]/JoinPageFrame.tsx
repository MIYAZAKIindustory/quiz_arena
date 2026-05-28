"use client";

import { PageLayout } from "@/components/PageLayout";

interface JoinPageFrameProps {
  screenTitle: string;
  children: React.ReactNode;
}

export function JoinPageFrame({
  screenTitle,
  children,
}: JoinPageFrameProps) {
  return (
    <PageLayout
      screenTitle={screenTitle}
      showMenu={false}
      showLocaleSwitch={false}
    >
      {children}
    </PageLayout>
  );
}
