import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function SecurityPage() { return <LegalDocumentPage params={Promise.resolve({ document: "security" })} />; }
