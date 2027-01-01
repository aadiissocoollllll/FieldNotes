import type { Metadata } from "next";
import { FollowingView } from "@/components/feed/following-view";

export const metadata: Metadata = {
  title: "Your feed",
  description: "Published documents from authors, publications, and topics you follow on THANATOS."
};

export default function FeedPage() {
  return <FollowingView basePath="/feed" />;
}
