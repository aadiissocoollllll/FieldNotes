import Link from "next/link";

export default function NotFound() {
  return (
    <main className="tn-status-page">
      <span className="tn-eyebrow">404 / Not Found</span>
      <h1>This record could not be found.</h1>
      <p>
        The page may have moved, been archived, or belong to a private workspace that requires sign-in.
      </p>
      <div className="tn-status-actions">
        <Link href="/discover" className="tn-btn tn-btn-primary">Explore Discover</Link>
        <Link href="/search" className="tn-btn">Search THANATOS</Link>
        <Link href="/" className="tn-btn tn-btn-ghost">Return home</Link>
      </div>
    </main>
  );
}
