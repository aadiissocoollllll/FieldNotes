import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";
export const metadata: Metadata = { title: "Literature Reviews", description: "Published literature reviews." };
export default function LiteratureReviewsPage() { return <ContentDirectory contentType="LITERATURE_REVIEW" />; }
