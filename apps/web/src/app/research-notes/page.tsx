import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Research notes", description: "Published THANATOS research notes." };
export default function ResearchNotesPage() { return <ContentDirectory contentType="RESEARCH_NOTE" />; }
