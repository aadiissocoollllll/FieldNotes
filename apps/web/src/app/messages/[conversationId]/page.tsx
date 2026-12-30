"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ConversationPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const router = useRouter();
  useEffect(() => router.replace(`/messages?conversation=${encodeURIComponent(conversationId)}`), [conversationId, router]);
  return <div className="page-loading">Opening conversation…</div>;
}
