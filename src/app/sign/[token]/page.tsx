import { getState } from "@/lib/store";
import { SignDocumentClient } from "@/components/SignDocumentClient";

export const dynamic = "force-dynamic";

export default async function SignTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const state = getState();
  const st = state.shareTokens.find((t) => t.token === token);
  const doc =
    state.documents.find((d) => d.id === st?.targetId) ??
    state.documents.find((d) => d.type === "agreement") ??
    state.documents[0];

  if (!doc) {
    return <div className="p-10 text-center text-sm">Document not found.</div>;
  }
  return <SignDocumentClient initialDoc={doc} />;
}
