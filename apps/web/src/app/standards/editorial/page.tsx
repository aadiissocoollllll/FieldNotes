import type { Metadata } from "next";
import { EditorialStandardsView } from "@/components/editorial-standards-view";

export const metadata: Metadata = {
  title: "Editorial Standards",
  description: "Thirteen institutional editorial standards governing verification, provenance, attribution, uncertainty, corrections, and accountability."
};

export default function StandardsEditorialPage() {
  return <EditorialStandardsView />;
}
