import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState, pushOutboxEmail } from "@/lib/store";
import { makeToken, formatCurrency } from "@/lib/utils";
import type { InvoiceLineItem } from "@/lib/types";

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(s.invoices);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { result: invoice } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const rawItems = Array.isArray(body?.lineItems) ? body.lineItems : [];
    const lineItems: InvoiceLineItem[] = rawItems.map(
      (item: { description?: string; quantity?: number; unitPriceCents?: number }) => {
        const qty = Number(item.quantity ?? 1);
        const unit = Number(item.unitPriceCents ?? 0);
        return {
          id: makeToken("li"),
          description: String(item.description ?? "Services"),
          quantity: qty,
          unitPriceCents: unit,
          amountCents: Math.round(qty * unit),
        };
      }
    );
    const subtotalCents = lineItems.reduce((sum, li) => sum + li.amountCents, 0);
    const discountPercent = Math.max(0, Math.min(100, Number(body?.discountPercent ?? 0)));
    const discountedCents = Math.round(subtotalCents * (1 - discountPercent / 100));
    const taxPercent = Math.max(0, Number(body?.taxPercent ?? 0));
    const totalCents = Math.round(discountedCents * (1 + taxPercent / 100));
    const nextNum = 1001 + s.invoices.length;
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10);
    const inv = {
      id: makeToken("inv"),
      clientId: body?.clientId || null,
      projectId: body?.projectId || null,
      number: String(body?.number ?? `INV-${nextNum}`),
      status: (body?.status ?? "draft") as "draft" | "sent" | "paid" | "overdue" | "cancelled",
      issueDate: String(body?.issueDate ?? today),
      dueDate: String(body?.dueDate ?? due),
      currency: String(body?.currency ?? s.workspace.defaultCurrency),
      subtotalCents,
      discountPercent,
      taxPercent,
      totalCents,
      poReference: String(body?.poReference ?? ""),
      servicePeriod: String(body?.servicePeriod ?? ""),
      notes: String(body?.notes ?? ""),
      lineItems,
      paidAt: null,
      createdAt: new Date().toISOString(),
    };
    s.invoices.unshift(inv);

    if (Array.isArray(body?.timeEntryIds)) {
      const idSet = new Set<string>(body.timeEntryIds);
      s.timeEntries = s.timeEntries.map((te) =>
        idSet.has(te.id) ? { ...te, invoicedId: inv.id } : te
      );
    }

    logActivity(s, {
      projectId: inv.projectId,
      verb: "created invoice",
      targetType: "invoice",
      targetTitle: `${inv.number} (${formatCurrency(inv.totalCents, inv.currency)})`,
      href: `/invoices/${inv.id}`,
    });

    if (inv.status === "sent") {
      const client = s.clients.find((c) => c.id === inv.clientId);
      pushOutboxEmail(s, {
        toEmail: client?.email ?? "client@example.com",
        subject: `Invoice ${inv.number} (${formatCurrency(inv.totalCents, inv.currency)})`,
        body: `Your invoice ${inv.number} is ready to view and print.`,
        actionUrl: `/invoices/${inv.id}`,
      });
    }
    return inv;
  });

  return NextResponse.json(invoice, { status: 201 });
}
