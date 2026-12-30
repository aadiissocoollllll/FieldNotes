import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function PrivacyPage() { return <LegalDocumentPage params={Promise.resolve({ document: "privacy" })} />; }
