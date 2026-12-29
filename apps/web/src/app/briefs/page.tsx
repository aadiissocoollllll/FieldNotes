import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Briefs", description: "Published THANATOS research and policy briefs." };
export default function BriefsPage() { return <ContentDirectory contentType="RESEARCH_BRIEF" />; }
