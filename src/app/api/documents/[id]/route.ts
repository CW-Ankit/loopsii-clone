import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getState, logActivity, mutateState } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const doc = getState().documents.find((d) => d.id === id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(doc);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const idx = s.documents.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const prev = s.documents[idx];
    const next = {
      ...prev,
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    if (body?.addComment) {
      next.comments = [
        ...(prev.comments ?? []),
        {
          id: `dcmt_${Date.now()}`,
          authorName: String(body.authorName ?? s.user.name),
          body: String(body.addComment),
          createdAt: new Date().toISOString(),
        },
      ];
      delete (next as Record<string, unknown>).addComment;
      delete (next as Record<string, unknown>).authorName;
    }
    if (Array.isArray(body?.lineItems)) {
      next.amountCents = body.lineItems.reduce(
        (sum: number, li: { quantity?: number; unitPriceCents?: number }) =>
          sum + Math.round(Number(li.quantity ?? 1) * Number(li.unitPriceCents ?? 0)),
        0
      );
    }
    if (body?.signedBy && !prev.signedAt) {
      next.status = "signed";
      next.signedAt = new Date().toISOString();
      next.signatureHash = crypto
        .createHash("sha256")
        .update(`${next.id}|${String(body.signedBy)}|${next.signedAt}|${next.content}|${next.amountCents}`)
        .digest("hex");
      logActivity(s, {
        projectId: next.projectId,
        actorName: String(body.signedBy),
        verb: "signed agreement",
        targetType: "document",
        targetTitle: next.title,
        href: "/documents",
      });
    }
    s.documents[idx] = next;
    return next;
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  mutateState((s) => {
    s.documents = s.documents.filter((d) => d.id !== id);
  });
  return NextResponse.json({ ok: true });
}
