import type { Metadata } from "next";
import { DiscoverView } from "@/components/feed/discover-view";

export const metadata: Metadata = {
  title: "Explore",
  description: "Discover published reporting, analysis, and scholarly research on THANATOS."
};

export default function ExplorePage() {
  return <DiscoverView basePath="/explore" />;
}
