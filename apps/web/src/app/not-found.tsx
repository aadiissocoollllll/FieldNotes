import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <span className="eyebrow">FIELDNOTES / 404</span>
      <h1>This page could not be found.</h1>
      <p>The route may have changed, or the publication may be private or no longer available.</p>
      <nav><Link className="button button-dark" href="/discover">Explore published work</Link><Link className="button button-outline" href="/">Return home</Link></nav>
    </main>
  );
}
