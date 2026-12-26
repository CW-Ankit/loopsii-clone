"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Copy, Printer, Send, Trash2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { BrandMark } from "@/components/BrandMark";
import { formatCurrency } from "@/lib/utils";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  if (!state) return null;

  const inv = state.invoices.find((i) => i.id === id);
  if (!inv) {
    return (
      <div className="space-y-2">
        <Link href="/documents?type=invoice" className="text-sm underline">← Back to invoices</Link>
        <p className="text-sm text-[var(--app-ink-subtle)]">Invoice not found.</p>
      </div>
    );
  }
  const client = state.clients.find((c) => c.id === inv.clientId);
  const discPct = inv.discountPercent ?? 0;
  const discCents = Math.round(inv.subtotalCents * (discPct / 100));
  const afterDiscCents = inv.subtotalCents - discCents;
  const taxCents = Math.max(0, inv.totalCents - afterDiscCents);

  const setStatus = async (status: "draft" | "sent" | "paid" | "cancelled") => {
    const res = await fetch(`/api/invoices/${inv.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await refresh();
      notify(`Marked as ${status}`, "success");
      if (status === "sent") setOutboxOpen(true);
    }
  };

  const duplicate = async () => {
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: inv.clientId,
        projectId: inv.projectId,
        discountPercent: discPct,
        taxPercent: inv.taxPercent,
        poReference: inv.poReference,
        servicePeriod: inv.servicePeriod,
        notes: inv.notes,
        lineItems: inv.lineItems.map((l) => ({
          description: l.description,
          quantity: l.quantity,
          unitPriceCents: l.unitPriceCents,
        })),
      }),
    });
    if (res.ok) {
      const created = await res.json();
      await refresh();
      notify(`Duplicated as ${created.number}`, "success");
      router.push(`/invoices/${created.id}`);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href="/documents?type=invoice" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Invoices
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={inv.status}
            onChange={(e) => setStatus(e.target.value as "draft" | "sent" | "paid" | "cancelled")}
            className="rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-3 py-1.5 text-xs font-medium"
          >
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button onClick={duplicate} className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--app-surface-hover)]">
            <Copy className="h-3.5 w-3.5" /> Duplicate
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--app-surface-hover)]">
            <Printer className="h-3.5 w-3.5" /> Download PDF
          </button>
          {inv.status === "draft" && (
            <button onClick={() => setStatus("sent")} className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-3.5 py-1.5 text-xs font-semibold">
              <Send className="h-3.5 w-3.5" /> Send invoice
            </button>
          )}
          {inv.status !== "paid" && (
            <button onClick={() => setStatus("paid")} className="inline-flex items-center gap-1 rounded-full bg-[#dff760] px-3.5 py-1.5 text-xs font-semibold text-[#1b1715]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Paid
            </button>
          )}
          <button
            onClick={async () => {
              await fetch(`/api/invoices/${inv.id}`, { method: "DELETE" });
              await refresh();
              router.push("/documents?type=invoice");
            }}
            title="Delete invoice"
            className="rounded-full border border-[var(--app-border)] p-1.5 text-[var(--app-ink-subtle)] hover:text-[#f03a23]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Printable White Invoice Sheet */}
      <div className="print-sheet rounded-3xl border border-[var(--app-border)] bg-white text-[#111] p-10 space-y-8 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <BrandMark href="/" size="md" showLabel />
            <div className="pt-2 text-xs text-[#666]">
              <div className="font-semibold text-black">{state.workspace.businessName}</div>
              <div>{state.workspace.businessAddress}</div>
              <div>{state.workspace.businessEmail}</div>
            </div>
          </div>
          <div className="text-right space-y-2">
            <div className="font-mono-code text-2xl font-semibold text-black">{inv.number}</div>
            <StatusBadge value={inv.status} />
            <div className="text-xs text-[#666] pt-1">
              <div>Issued: {inv.issueDate}</div>
              <div>Due: {inv.dueDate}</div>
              {inv.poReference && <div>PO: {inv.poReference}</div>}
              {inv.servicePeriod && <div>Period: {inv.servicePeriod}</div>}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#f7f7f7] border border-[#e7e7e7] p-4 text-xs space-y-0.5">
          <div className="uppercase tracking-wide text-[10px] text-[#777]">Bill To</div>
          <div className="font-semibold text-sm text-black">{client?.company ?? "Client"}</div>
          <div className="text-[#555]">{client?.name}</div>
          <div className="text-[#555]">{client?.email}</div>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e7e7e7] text-[11px] uppercase text-[#777]">
            <tr>
              <th className="py-2">Description</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0eb]">
            {inv.lineItems.map((li) => (
              <tr key={li.id}>
                <td className="py-3 font-medium">{li.description}</td>
                <td className="py-3 text-right font-mono-code">{li.quantity}</td>
                <td className="py-3 text-right font-mono-code">{formatCurrency(li.unitPriceCents, inv.currency)}</td>
                <td className="py-3 text-right font-mono-code font-semibold">{formatCurrency(li.amountCents, inv.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end border-t border-[#e7e7e7] pt-4">
          <div className="w-64 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#666]">
              <span>Subtotal</span>
              <span className="font-mono-code">{formatCurrency(inv.subtotalCents, inv.currency)}</span>
            </div>
            {discPct > 0 && (
              <div className="flex justify-between text-[#666]">
                <span>Discount ({discPct}%)</span>
                <span className="font-mono-code">-{formatCurrency(discCents, inv.currency)}</span>
              </div>
            )}
            {inv.taxPercent > 0 && (
              <div className="flex justify-between text-[#666]">
                <span>Tax ({inv.taxPercent}%)</span>
                <span className="font-mono-code">{formatCurrency(taxCents, inv.currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-semibold pt-2 border-t border-[#e7e7e7]">
              <span>Total</span>
              <span className="font-mono-code">{formatCurrency(inv.totalCents, inv.currency)}</span>
            </div>
          </div>
        </div>

        {inv.notes && (
          <div className="text-xs text-[#666] pt-4 border-t border-[#f0f0eb]">{inv.notes}</div>
        )}
      </div>
    </div>
  );
}
