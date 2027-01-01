import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How THANATOS handles account records, private research workspaces, direct messages, notifications, and reader storage.",
  robots: { index: false, follow: true }
};

export default function PrivacyPage() {
  return <LegalDocumentView slug="privacy" />;
}
