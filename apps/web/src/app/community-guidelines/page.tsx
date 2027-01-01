import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/docs/legal-document-view";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description: "Draft expectations for constructive scholarly and editorial discussion on THANATOS.",
  robots: { index: false, follow: true }
};

export default function CommunityGuidelinesPage() {
  return <LegalDocumentView slug="community-guidelines" />;
}
