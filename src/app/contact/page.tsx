"use client";

import { DocPage } from "@/components/DocPage";
import { contactDoc } from "@/content/info";

export default function ContactPage() {
  return <DocPage screenTitleKey="nav.contact" bundle={contactDoc} />;
}
