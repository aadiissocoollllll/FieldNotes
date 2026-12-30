import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";
export const metadata: Metadata = { title: "Review Articles", description: "Published scholarly review articles." };
export default function ReviewArticlesPage() { return <ContentDirectory contentType="REVIEW_ARTICLE" />; }
