"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";

export default function PublicationsDashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [publications, setPublications] = useState<{ id: string; name: string; slug: string; _count: { articles: number } }[]>([]);
  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ publications: typeof publications }>("/publications").then(({ publications: items }) => setPublications(items)).catch(() => setPublications([]));
  }, [loading, user, router]);
  return <main className="dashboard-page"><header><span className="eyebrow">DASHBOARD / PUBLICATIONS</span><h1>Publications</h1></header><section className="dashboard-recent">{publications.length ? publications.map((publication) => <Link className="publication-row" href={`/publications/${publication.slug}`} key={publication.id}><span className="publication-monogram">{publication.name.slice(0,1)}</span><span><b>{publication.name}</b><small>{publication._count.articles} stories</small></span></Link>) : <div className="workspace-empty"><b>No publications yet</b><p>Create a publication from the studio.</p></div>}</section></main>;
}
