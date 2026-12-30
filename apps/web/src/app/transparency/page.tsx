import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function TransparencyPage() { return <LegalDocumentPage params={Promise.resolve({ document: "community-guidelines" })} />; }
