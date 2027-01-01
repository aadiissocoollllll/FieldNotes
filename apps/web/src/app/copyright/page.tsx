import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Copyright & Attribution Policy",
  description: "Draft policy on copyright ownership, scholarly attribution, licensing, and infringement notices.",
  robots: { index: false, follow: true }
};

export default function CopyrightPage() {
  return <LegalDocumentView slug="copyright" />;
}
