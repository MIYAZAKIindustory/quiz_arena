"use client";

import { DocPage } from "@/components/DocPage";
import { privacyPolicy } from "@/content/legal";

export default function PrivacyPage() {
  return <DocPage screenTitleKey="nav.privacy" bundle={privacyPolicy} />;
}
