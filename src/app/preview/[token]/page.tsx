import Link from "next/link";
import { loadWorkspaceState, resolveWorkspaceByShareToken } from "@/lib/store";
import { BrandMark } from "@/components/BrandMark";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PreviewTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const resolved = await resolveWorkspaceByShareToken(token);
  if (!resolved) {
    return <div className="p-10 text-center text-sm">Invalid or expired preview link.</div>;
  }
  const state = await loadWorkspaceState(resolved.workspaceId);
  const doc =
    state.documents.find((d) => d.id === resolved.targetId) ?? state.documents[0];

  return (
    <div className="min-h-screen bg-[#f6f6f4] p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <BrandMark href="/" size="md" />
          <Link href={`/sign/${token}`} className="rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black">
            Sign Document
          </Link>
        </header>
        {doc && (
          <article className="rounded-3xl border border-[#e7e7e2] bg-white p-10 space-y-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold tracking-[-0.03em]">
                {doc.title}
              </h1>
              <StatusBadge value={doc.status} />
            </div>
            {doc.amountCents > 0 && (
              <div className="font-mono-code text-lg font-semibold">
                {formatCurrency(doc.amountCents)}
              </div>
            )}
            <div className="whitespace-pre-line text-sm leading-relaxed text-[#333] border-t border-[#f0f0eb] pt-5">
              {doc.content}
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
