import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Security & Vulnerability Disclosure",
  description: "Draft security overview and responsible disclosure guidance for THANATOS infrastructure.",
  robots: { index: false, follow: true }
};

export default function SecurityPage() {
  return <LegalDocumentView slug="security" />;
}
