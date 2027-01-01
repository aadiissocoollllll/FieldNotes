import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Cookie & Local Storage Notice",
  description: "Draft disclosure of essential authentication cookies and client-side browser storage used by THANATOS.",
  robots: { index: false, follow: true }
};

export default function CookiePolicyPage() {
  return <LegalDocumentView slug="cookies" />;
}
