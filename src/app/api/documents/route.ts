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
    const item = {
      id: makeToken("doc"),
      projectId: body?.projectId || null,
      clientId: body?.clientId || null,
      title,
      type: (body?.type ?? "note") as "note" | "proposal" | "agreement" | "brief",
      content: String(body?.content ?? "# New Document\n\nStart writing..."),
      status: (body?.status ?? "draft") as "draft" | "shared" | "signed",
      amountCents: Number(body?.amountCents ?? 0),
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
