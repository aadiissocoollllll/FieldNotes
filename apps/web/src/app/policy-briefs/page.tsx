import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Policy briefs", description: "Published THANATOS policy briefs." };
export default function PolicyBriefsPage() { return <ContentDirectory contentType="POLICY_BRIEF" />; }
