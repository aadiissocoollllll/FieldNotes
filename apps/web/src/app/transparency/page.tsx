import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Transparency & Governance Report",
  description: "Honest record of implemented controls, pending operator decisions, and verification boundaries.",
  robots: { index: false, follow: true }
};

export default function TransparencyPage() {
  return <LegalDocumentView slug="transparency" />;
}
