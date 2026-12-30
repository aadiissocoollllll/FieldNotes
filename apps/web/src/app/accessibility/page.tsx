import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function AccessibilityPage() { return <LegalDocumentPage params={Promise.resolve({ document: "accessibility" })} />; }
