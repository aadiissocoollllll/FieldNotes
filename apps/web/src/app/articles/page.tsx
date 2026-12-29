import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Articles", description: "Published THANATOS articles." };
export default function ArticlesPage() { return <ContentDirectory contentType="ARTICLE" />; }
