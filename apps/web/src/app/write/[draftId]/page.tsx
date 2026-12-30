import { redirect } from "next/navigation";

export default async function WriteDraftPage({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = await params;
  redirect(`/studio/articles/${draftId}`);
}
