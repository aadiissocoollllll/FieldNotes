import type { Metadata } from "next";
export const metadata: Metadata = { title: "Submission Guidelines", description: "How to prepare and submit work to THANATOS publications." };
export default function SubmissionGuidelinesPage() {
  return <main className="information-page"><header className="information-header"><span className="eyebrow">SUBMISSIONS</span><h1>Submission guidelines</h1><p>Submission requirements belong to each publication. THANATOS does not automatically apply peer review.</p></header><div className="information-content">{[
    ["Choose a publication", "Confirm document type, audience, scope and independent publication standards."],
    ["Complete the draft", "Add title, summary, author information, body, public references and relevant structured fields."],
    ["Separate private work", "Do not include confidential sources or private notes merely to make a submission look complete."],
    ["Submit deliberately", "Submitting shares the article with authorized publication reviewers. It does not confirm publication."],
    ["Respond to review", "Revise requested material and retain review context for the public record where applicable."]
  ].map(([title,body],index)=><section className="information-section" id={`section-${index+1}`} key={title}><span className="information-index">{String(index+1).padStart(2,"0")}</span><div><h2>{title}</h2><p>{body}</p></div></section>)}</div></main>;
}
