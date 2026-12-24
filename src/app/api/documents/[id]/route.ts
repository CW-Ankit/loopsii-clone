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
