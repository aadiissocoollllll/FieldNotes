import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Accessibility Statement",
  description: "Draft commitment and technical implementation notes for keyboard, screen-reader, and visual accessibility.",
  robots: { index: false, follow: true }
};

export default function AccessibilityPage() {
  return <LegalDocumentView slug="accessibility" />;
}
