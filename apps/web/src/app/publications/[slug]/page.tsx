"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { FollowButton } from "@/components/reader-actions";
import { ArticleList } from "@/components/article-list";

type Publication = {
  name: string; slug: string; description: string; editorialPolicy: string; kind: string;
};

export default function PublicationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [publication, setPublication] = useState<Publication | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ publication: Publication }>(`/public/publications/${slug}`)
      .then(({ publication: result }) => setPublication(result))
      .catch((problem: unknown) => setError(problem instanceof ApiError ? problem.message : "Publication is unavailable."));
  }, [slug]);
  return (
    <div className="public-page">
      {!publication ? <div className="page-loading">{error || "Finding this publication…"}</div> : <>
        <section className="publication-masthead"><Link href="/publications" className="eyebrow">← ALL PUBLICATIONS</Link><span className="publication-masthead-monogram">{publication.name.slice(0, 1)}</span><span className="eyebrow"><span className="eyebrow-line" /> INDEPENDENT PUBLICATION</span><h1>{publication.name}</h1><p>{publication.description || "Independent reporting, published with care."}</p><FollowButton kind="publications" value={slug} label={publication.name} />{publication.editorialPolicy && <details><summary>Our editorial policy</summary><p>{publication.editorialPolicy}</p></details>}</section>
        <section className="public-feed"><div className="feed-heading"><div><span className="eyebrow">THE PUBLIC RECORD</span><h2>Published work</h2></div></div><ArticleList publication={slug} /></section>
      </>}
    </div>
  );
}
