"use client";

import Link from "next/link";
import { PageLayout } from "@/components/PageLayout";
import { useLocale } from "@/components/LocaleProvider";
import type { UiLocale } from "@/lib/ui-locale";

export type DocSection = {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
};

export function getDocContent(
  locale: UiLocale,
  bundle: Record<UiLocale, { title: string; sections: DocSection[] }>
) {
  return bundle[locale] ?? bundle.en ?? bundle.ja;
}

interface DocPageProps {
  screenTitleKey: string;
  bundle: Record<UiLocale, { title: string; sections: DocSection[] }>;
}

export function DocPage({ screenTitleKey, bundle }: DocPageProps) {
  const { locale, t } = useLocale();
  const doc = getDocContent(locale, bundle);

  return (
    <PageLayout screenTitle={t(screenTitleKey)}>
      <article className="mx-auto max-w-3xl space-y-8 p-6 pb-12 md:p-10">
        <header>
          <h2 className="theme-accent-title text-2xl font-bold md:text-3xl">{doc.title}</h2>
          <p className="theme-muted mt-2 text-sm">
            <Link href="/admin/quiz" className="theme-link underline">
              ← {t("nav.quizEdit")}
            </Link>
          </p>
        </header>

        {doc.sections.map((section, i) => (
          <section key={i} className="space-y-3">
            {section.heading && (
              <h3 className="theme-section-title text-lg">{section.heading}</h3>
            )}
            {section.paragraphs?.map((p, j) => (
              <p key={j} className="theme-muted text-sm leading-relaxed md:text-base">
                {p}
              </p>
            ))}
            {section.list && (
              <ul className="theme-muted list-disc space-y-1 pl-5 text-sm md:text-base">
                {section.list.map((item, k) => (
                  <li key={k}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </PageLayout>
  );
}
