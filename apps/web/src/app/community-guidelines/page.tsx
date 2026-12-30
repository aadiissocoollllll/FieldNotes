import { LegalDocumentPage } from "@/app/legal/[document]/page";
export default function CommunityGuidelinesPage() { return <LegalDocumentPage params={Promise.resolve({ document: "community-guidelines" })} />; }
