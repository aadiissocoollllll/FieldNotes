import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";
export const metadata: Metadata = { title: "Policy Briefs", description: "Published policy briefs." };
export default function PolicyBriefsPage() { return <ContentDirectory contentType="POLICY_BRIEF" />; }
