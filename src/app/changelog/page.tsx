"use client";

import { DocPage } from "@/components/DocPage";
import { changelogDoc } from "@/content/info";

export default function ChangelogPage() {
  return <DocPage screenTitleKey="nav.changelog" bundle={changelogDoc} />;
}
