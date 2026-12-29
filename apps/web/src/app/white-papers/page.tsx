import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "White papers", description: "Published THANATOS white papers." };
export default function WhitePapersPage() { return <ContentDirectory contentType="WHITE_PAPER" />; }
