"use client";

import { DocPage } from "@/components/DocPage";
import { termsOfService } from "@/content/legal";

export default function TermsPage() {
  return <DocPage screenTitleKey="nav.terms" bundle={termsOfService} />;
}
