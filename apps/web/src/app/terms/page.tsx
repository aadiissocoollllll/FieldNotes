import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function TermsPage() { return <LegalDocumentPage params={Promise.resolve({ document: "terms" })} />; }
