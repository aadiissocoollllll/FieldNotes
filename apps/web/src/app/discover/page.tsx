import type { Metadata } from "next";
import { DiscoverView } from "@/components/feed/discover-view";

export const metadata: Metadata = {
  title: "Discover",
  description: "Explore published reporting, essays, research papers, technical reports, and datasets across THANATOS."
};

export default function DiscoverPage() {
  return <DiscoverView basePath="/discover" />;
}
