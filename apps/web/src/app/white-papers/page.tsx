import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "White papers", description: "Explore published white papers, prepare a structured draft, and follow the editorial publishing workflow." };
export default function WhitePapersPage() { return <ContentDirectory contentType="WHITE_PAPER" />; }
