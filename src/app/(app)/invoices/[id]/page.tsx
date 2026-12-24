"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Printer, Send } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { BrandMark } from "@/components/BrandMark";
import { formatCurrency } from "@/lib/utils";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  if (!state) return null;

  const inv = state.invoices.find((i) => i.id === id);
  if (!inv) {
    return (
      <div>
        <Link href="/invoices" className="text-sm underline">
          ← Back to invoices
        </Link>
        <p className="mt-2 text-sm text-[#666]">Invoice not found.</p>
      </div>
    );
  }
  const client = state.clients.find((c) => c.id === inv.clientId);

  const setStatus = async (status: "sent" | "paid") => {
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

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66665f] hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Invoices
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-xs font-medium hover:border-black"
          >
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
          {inv.status === "draft" && (
            <button
              onClick={() => setStatus("sent")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-black px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Send className="h-3.5 w-3.5" /> Send to Client
            </button>
          )}
          {inv.status !== "paid" && (
            <button
              onClick={() => setStatus("paid")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-3.5 py-2 text-xs font-semibold text-black"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Paid
            </button>
          )}
        </div>
      </div>

      {/* Printable sheet */}
      <div className="print-sheet rounded-3xl border border-[#e7e7e2] bg-white p-10 space-y-8 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <BrandMark href="/" size="md" showLabel={true} />
            <div className="pt-2 text-xs text-[#666]">
              <div className="font-semibold text-black">{state.workspace.businessName}</div>
              <div>{state.workspace.businessAddress}</div>
              <div>{state.workspace.businessEmail}</div>
            </div>
          </div>
          <div className="text-right space-y-2">
            <div className="font-mono-code text-2xl font-semibold">{inv.number}</div>
            <StatusBadge value={inv.status} />
            <div className="text-xs text-[#666] pt-1">
              <div>Issued: {inv.issueDate}</div>
              <div>Due: {inv.dueDate}</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#fafaf8] border border-[#e7e7e2] p-4 text-xs space-y-0.5">
          <div className="uppercase tracking-wide text-[10px] text-[#777]">Bill To</div>
          <div className="font-semibold text-sm text-black">{client?.company ?? "Client"}</div>
          <div className="text-[#555]">{client?.name}</div>
          <div className="text-[#555]">{client?.email}</div>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e7e7e2] text-[11px] uppercase text-[#777]">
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
                <td className="py-3 text-right font-mono-code">
                  {formatCurrency(li.unitPriceCents, inv.currency)}
                </td>
                <td className="py-3 text-right font-mono-code font-semibold">
                  {formatCurrency(li.amountCents, inv.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end border-t border-[#e7e7e2] pt-4">
          <div className="w-60 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#666]">
              <span>Subtotal</span>
              <span className="font-mono-code">
                {formatCurrency(inv.subtotalCents, inv.currency)}
              </span>
            </div>
            {inv.taxPercent > 0 && (
              <div className="flex justify-between text-[#666]">
                <span>Tax ({inv.taxPercent}%)</span>
                <span className="font-mono-code">
                  {formatCurrency(inv.totalCents - inv.subtotalCents, inv.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-lg font-semibold pt-2 border-t border-[#e7e7e2]">
              <span>Total</span>
              <span className="font-mono-code">
                {formatCurrency(inv.totalCents, inv.currency)}
              </span>
            </div>
          </div>
        </div>

        {inv.notes && (
          <div className="text-xs text-[#666] pt-4 border-t border-[#f0f0eb]">
            {inv.notes}
          </div>
        )}
      </div>
    </div>
  );
}
