import { NextRequest, NextResponse } from "next/server";
import { getState, logActivity, mutateState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET() {
  return NextResponse.json(getState().documents);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const title = String(body?.title ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  const doc = mutateState((s) => {
    const now = new Date().toISOString();
    const lineItems = Array.isArray(body?.lineItems) ? body.lineItems : undefined;
    const derivedAmount =
      lineItems && lineItems.length > 0
        ? lineItems.reduce(
            (sum: number, li: { quantity?: number; unitPriceCents?: number }) =>
              sum + Math.round(Number(li.quantity ?? 1) * Number(li.unitPriceCents ?? 0)),
            0
          )
        : Number(body?.amountCents ?? 0);
    const item = {
      id: makeToken("doc"),
      projectId: body?.projectId || null,
      clientId: body?.clientId || null,
      title,
      type: (body?.type ?? "note") as "note" | "proposal" | "agreement" | "brief" | "estimate",
      content: String(body?.content ?? "# New Document\n\nStart writing..."),
      status: (body?.status ?? "draft") as
        | "draft"
        | "shared"
        | "sent"
        | "accepted"
        | "changes_requested"
        | "signed",
      amountCents: derivedAmount,
      lineItems,
      coverColor: String(body?.coverColor ?? "#dff760"),
      footerLeft: String(body?.footerLeft ?? ""),
      footerRight: String(body?.footerRight ?? s.user.name),
      comments: [],
      clientVisible: Boolean(body?.clientVisible),
      signedBy: null,
      signedAt: null,
      signatureDataUrl: null,
      updatedAt: now,
      createdAt: now,
    };
    s.documents.unshift(item);
    logActivity(s, {
      projectId: item.projectId,
      verb: `created ${item.type}`,
      targetType: "document",
      targetTitle: item.title,
      href: "/documents",
    });
    return item;
  });
  return NextResponse.json(doc, { status: 201 });
}
