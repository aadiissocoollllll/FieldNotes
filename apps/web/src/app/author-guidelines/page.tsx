import type { Metadata } from "next";

export const metadata: Metadata = { title: "Author Guidelines", description: "Responsibilities for authors publishing through THANATOS." };

export default function AuthorGuidelinesPage() {
  return <main className="information-page"><header className="information-header"><span className="eyebrow">AUTHOR GOVERNANCE</span><h1>Author guidelines</h1><p>Authors remain responsible for accuracy, permissions, citations and disclosure obligations.</p></header><div className="information-content">{[
    ["Prepare the work", "Identify the document type, title, author, summary, sources and limitations before submission."],
    ["Use evidence responsibly", "Verify claims, represent uncertainty and distinguish fact from interpretation."],
    ["Respect rights", "Obtain permissions for third-party text and media and attribute original work."],
    ["Disclosure", "Declare conflicts and AI-assisted research or writing where publication policy requires it."],
    ["Submit and revise", "A submission is not publication. Respond to authorized review requests and preserve material corrections."]
  ].map(([title, body], index) => <section className="information-section" id={`section-${index + 1}`} key={title}><span className="information-index">{String(index + 1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
