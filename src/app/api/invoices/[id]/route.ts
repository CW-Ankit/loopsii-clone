import { NextRequest, NextResponse } from "next/server";
import { getState, logActivity, mutateState, pushOutboxEmail } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const inv = getState().invoices.find((i) => i.id === id);
  if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(inv);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const idx = s.invoices.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    const prev = s.invoices[idx];
    const next = { ...prev, ...body, id };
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
  const { id } = await params;
  mutateState((s) => {
    s.invoices = s.invoices.filter((i) => i.id !== id);
  });
  return NextResponse.json({ ok: true });
}
