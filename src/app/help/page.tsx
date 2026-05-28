"use client";

import { DocPage } from "@/components/DocPage";
import { helpDoc } from "@/content/info";

export default function HelpPage() {
  return <DocPage screenTitleKey="nav.help" bundle={helpDoc} />;
}
