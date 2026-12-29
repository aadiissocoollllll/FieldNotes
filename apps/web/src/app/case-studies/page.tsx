import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Case studies", description: "Published THANATOS case studies." };
export default function CaseStudiesPage() { return <ContentDirectory contentType="CASE_STUDY" />; }
