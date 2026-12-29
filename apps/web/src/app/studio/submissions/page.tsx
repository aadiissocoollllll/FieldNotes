"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";

type Submission = {
  id: string;
  status: string;
  message: string;
  submittedAt: string;
  publication: { id: string; name: string; slug: string };
  article: { id: string; title: string; subtitle: string; excerpt: string; status: string };
  comments: { id: string; content: string; createdAt: string; author: { name: string } }[];
};

export default function SubmissionsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/signin"); return; }
    api<{ submissions: Submission[] }>("/submissions")
      .then(({ submissions: items }) => setSubmissions(items))
      .catch((problem) => setError(problem instanceof ApiError ? problem.message : "Submissions could not be loaded."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  return (
    <div className="workspace-page">
      <WorkspaceSidebar active="submissions" />
      <main className="workspace-main">
        <div className="workspace-topline"><span><Link href="/studio">RESEARCH STUDIO</Link> / SUBMISSIONS</span><span>EDITORIAL <i /></span></div>
        <section className="workspace-welcome"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR EDITORIAL WORK</span><h1>Track every<br /><em>submission.</em></h1><p>Review status and editorial feedback for stories you have submitted.</p></div></section>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {loading ? <div className="page-loading">Loading submissions…</div> : submissions.length === 0 ? <div className="workspace-empty"><span>☷</span><div><b>No submissions yet.</b><p>Stories submitted to publications will appear here.</p></div></div> : <div className="submission-list">{submissions.map((submission) => <article className="submission-card" key={submission.id}>
          <div className="submission-top"><span className={`status-pill status-${submission.status.toLowerCase()}`}>{submission.status.replaceAll("_", " ")}</span><span>{submission.publication.name}</span><small>{new Date(submission.submittedAt).toLocaleDateString()}</small></div>
          <div className="submission-body"><div><h3>{submission.article.title}</h3>{submission.article.subtitle && <p className="story-subtitle">{submission.article.subtitle}</p>}<p>{submission.article.excerpt || submission.message || "No summary provided."}</p></div><div className="submission-actions"><Link href={`/studio/articles/${submission.article.id}`} className="approve-button">Open draft ↗</Link></div></div>
          {submission.comments.length > 0 && <div className="review-comments"><span className="eyebrow">REVIEW NOTES</span>{submission.comments.map((comment) => <p key={comment.id}><b>{comment.author.name}</b> · {comment.content}</p>)}</div>}
        </article>)}</div>}
      </main>
    </div>
  );
}
