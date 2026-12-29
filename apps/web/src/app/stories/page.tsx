import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Stories", description: "Published THANATOS stories." };
export default function StoriesPage() { return <ContentDirectory contentType="STORY" />; }
