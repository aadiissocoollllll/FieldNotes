import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Draft terms governing access to and use of the THANATOS research, editorial, and publishing platform.",
  robots: { index: false, follow: true }
};

export default function TermsPage() {
  return <LegalDocumentView slug="terms" />;
}
