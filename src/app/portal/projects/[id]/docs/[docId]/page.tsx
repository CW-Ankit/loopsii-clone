import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth";
import { loadWorkspaceState } from "@/lib/store";
import { BrandMark } from "@/components/BrandMark";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PortalProjectDocPage({
  params,
}: {
  params: Promise<{ id: string; docId: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id, docId } = await params;
  const state = await loadWorkspaceState(session.workspaceId);
  const doc = state.documents.find((d) => d.id === docId);

  return (
    <div className="min-h-screen bg-[#f6f6f4] p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <BrandMark href="/" size="md" />
          <Link
            href={`/portal/projects/${id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666] hover:text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Portal
          </Link>
        </header>
        {doc ? (
          <article className="rounded-3xl border border-[#e7e7e2] bg-white p-10 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl font-semibold tracking-[-0.03em]">{doc.title}</h1>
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
            {doc.status !== "signed" && (
              <div className="pt-4">
                <Link
                  href="/sign/roi-change-order"
                  className="inline-flex rounded-xl bg-[#c4f041] px-5 py-2.5 text-xs font-semibold text-black"
                >
                  Review &amp; Sign
                </Link>
              </div>
            )}
          </article>
        ) : (
          <p className="text-sm text-[#666]">Document not found.</p>
        )}
      </div>
    </div>
  );
}
