import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState, pushOutboxEmail } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const s = await loadWorkspaceState(session.workspaceId);
  const inv = s.invoices.find((i) => i.id === id);
  if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(inv);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { result: updated } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const idx = s.invoices.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    const prev = s.invoices[idx];
    const next = { ...prev, ...body, id };
    if (Array.isArray(body?.lineItems) || body?.discountPercent !== undefined || body?.taxPercent !== undefined) {
      const items = next.lineItems ?? [];
      const subtotalCents = items.reduce(
        (sum: number, li: { quantity: number; unitPriceCents: number; amountCents?: number }) =>
          sum + Math.round(Number(li.quantity ?? 1) * Number(li.unitPriceCents ?? 0)),
        0
      );
      const disc = Math.max(0, Math.min(100, Number(next.discountPercent ?? 0)));
      const tax = Math.max(0, Number(next.taxPercent ?? 0));
      next.subtotalCents = subtotalCents;
      next.totalCents = Math.round(Math.round(subtotalCents * (1 - disc / 100)) * (1 + tax / 100));
    }
    if (body?.status === "paid" && prev.status !== "paid") {
      next.paidAt = new Date().toISOString();
      logActivity(s, {
        projectId: next.projectId,
        verb: "marked invoice paid",
        targetType: "invoice",
        targetTitle: `${next.number} (${formatCurrency(next.totalCents, next.currency)})`,
        href: `/invoices/${next.id}`,
      });
    }
    if (body?.status === "sent" && prev.status === "draft") {
      const client = s.clients.find((c) => c.id === next.clientId);
      pushOutboxEmail(s, {
        toEmail: client?.email ?? "client@example.com",
        subject: `Invoice ${next.number} (${formatCurrency(next.totalCents, next.currency)})`,
        body: `Your invoice ${next.number} from ${s.workspace.businessName} is ready.`,
        actionUrl: `/invoices/${next.id}`,
      });
    }
    s.invoices[idx] = next;
    return next;
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await mutateWorkspaceState(session.workspaceId, (s) => {
    s.invoices = s.invoices.filter((i) => i.id !== id);
  });
  return NextResponse.json({ ok: true });
}
