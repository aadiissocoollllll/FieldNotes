"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/signin?next=/profile");
    else if (user.profileVisibility === "PRIVATE") router.replace("/settings/privacy");
    else router.replace(`/authors/${user.username}`);
  }, [loading, user, router]);
  return <div className="page-loading">Opening your profile…</div>;
}
