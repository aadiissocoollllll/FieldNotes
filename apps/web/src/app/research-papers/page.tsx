import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Research papers", description: "Published THANATOS research papers." };
export default function ResearchPapersPage() { return <ContentDirectory contentType="RESEARCH_PAPER" />; }
