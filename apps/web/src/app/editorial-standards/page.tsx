import type { Metadata } from "next";
import { EditorialStandardsView } from "@/components/editorial-standards-view";

export const metadata: Metadata = {
  title: "Editorial Standards",
  description: "THANATOS platform governance baseline and independent publication editorial responsibility."
};

export default function EditorialStandardsPage() {
  return <EditorialStandardsView />;
}
