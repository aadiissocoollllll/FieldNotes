import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";
export const metadata: Metadata = { title: "Working Papers", description: "Published working papers." };
export default function WorkingPapersPage() { return <ContentDirectory contentType="WORKING_PAPER" />; }
