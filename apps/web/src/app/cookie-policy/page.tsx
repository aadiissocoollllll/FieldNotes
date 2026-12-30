import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function CookiePolicyPage() { return <LegalDocumentPage params={Promise.resolve({ document: "cookies" })} />; }
