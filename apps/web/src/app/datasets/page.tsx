import type { Metadata } from "next";
import { ContentDirectory } from "@/components/content-directory";
export const metadata: Metadata = { title: "Datasets", description: "Published dataset descriptions." };
export default function DatasetsPage() { return <ContentDirectory contentType="DATASET" />; }
