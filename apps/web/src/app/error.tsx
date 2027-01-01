"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("THANATOS route error:", error.message);
  }, [error]);

  return (
    <main className="tn-status-page" role="alert">
      <span className="tn-eyebrow">System Error</span>
      <h1>Something interrupted this page.</h1>
      <p>
        We could not finish loading this view. You can try again safely, or return to the public record while the service recovers.
      </p>
      {error.digest && (
        <code style={{ fontFamily: "var(--font-technical)", fontSize: "0.75rem", color: "var(--fg-muted)" }}>
          Ref: {error.digest}
        </code>
      )}
      <div className="tn-status-actions">
        <button type="button" className="tn-btn tn-btn-primary" onClick={() => reset()}>
          Try again
        </button>
        <Link href="/discover" className="tn-btn">Explore Discover</Link>
        <Link href="/" className="tn-btn tn-btn-ghost">Home</Link>
      </div>
    </main>
  );
}
