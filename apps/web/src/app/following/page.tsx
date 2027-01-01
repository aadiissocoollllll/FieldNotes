import type { Metadata } from "next";
import { FollowingView } from "@/components/feed/following-view";

export const metadata: Metadata = {
  title: "Following",
  description: "Your personalized reading feed of published work from authors, publications, and topics you follow."
};

export default function FollowingPage() {
  return <FollowingView basePath="/following" />;
}
