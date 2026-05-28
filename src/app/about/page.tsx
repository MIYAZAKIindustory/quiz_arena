"use client";

import { DocPage } from "@/components/DocPage";
import { aboutDoc } from "@/content/info";

export default function AboutPage() {
  return <DocPage screenTitleKey="nav.about" bundle={aboutDoc} />;
}
