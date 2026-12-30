import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";
export const metadata: Metadata = { title: "Case Studies", description: "Published case studies." };
export default function CaseStudiesPage() { return <ContentDirectory contentType="CASE_STUDY" />; }
