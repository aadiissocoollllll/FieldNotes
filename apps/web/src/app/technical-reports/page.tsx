import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";

export const metadata: Metadata = { title: "Technical Reports", description: "Published technical reports and implementation research." };
export default function TechnicalReportsPage() {
  return <ContentDirectory contentType="TECHNICAL_REPORT" />;
}
