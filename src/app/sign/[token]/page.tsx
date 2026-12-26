import { loadWorkspaceState, resolveWorkspaceByShareToken } from "@/lib/store";
import { SignDocumentClient } from "@/components/SignDocumentClient";

export const dynamic = "force-dynamic";

export default async function SignTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const resolved = await resolveWorkspaceByShareToken(token);
  if (!resolved) {
    return <div className="p-10 text-center text-sm">Invalid or expired signature link.</div>;
  }
  const state = await loadWorkspaceState(resolved.workspaceId);
  const doc =
    state.documents.find((d) => d.id === resolved.targetId) ??
    state.documents.find((d) => d.type === "agreement") ??
    state.documents[0];

  if (!doc) {
    return <div className="p-10 text-center text-sm">Document not found.</div>;
  }
  return <SignDocumentClient initialDoc={doc} shareToken={token} />;
}
