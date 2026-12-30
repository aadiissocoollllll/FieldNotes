import type { Metadata } from "next";

export const metadata: Metadata = { title: "Theory — forthcoming", description: "THANATOS theory content has not yet been supplied.", robots: { index: false, follow: true } };

export default function TheoryPage() {
  return (
    <main className="information-page">
      <header className="information-header"><span className="eyebrow">THANATOS / THEORY</span><h1>Forthcoming</h1><p>No theory text has been supplied. This page contains no invented intellectual history, argument or conclusion.</p><span className="information-status information-status-coming-soon">Unpublished</span></header>
    </main>
  );
}
