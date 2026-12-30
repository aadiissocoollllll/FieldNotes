import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function CopyrightPage() { return <LegalDocumentPage params={Promise.resolve({ document: "copyright" })} />; }
