"use client";

import { DocPage } from "@/components/DocPage";
import { requirementsDoc } from "@/content/info";

export default function RequirementsPage() {
  return <DocPage screenTitleKey="nav.requirements" bundle={requirementsDoc} />;
}
