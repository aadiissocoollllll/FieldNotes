import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Technical reports", description: "Published THANATOS technical reports." };
export default function ReportsPage() { return <ContentDirectory contentType="TECHNICAL_REPORT" />; }
