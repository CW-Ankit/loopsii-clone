"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

export default function InvoicesPage() {
  const { state } = useWorkspace();
  if (!state) return null;

  const paid = state.invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.totalCents, 0);
  const sent = state.invoices
    .filter((i) => i.status === "sent")
    .reduce((s, i) => s + i.totalCents, 0);
  const overdue = state.invoices
    .filter((i) => i.status === "overdue")
    .reduce((s, i) => s + i.totalCents, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Invoices</h1>
          <p className="text-sm text-[#66665f]">
            Create printable invoices straight from unbilled hours.
          </p>
        </div>
        <Link
          href="/invoices/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
        >
          <Plus className="h-4 w-4" /> New Invoice
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e7e7e2] bg-[#c4f041]/25 p-4">
          <div className="text-xs text-[#3b4d00]">Paid</div>
          <div className="font-mono-code text-2xl font-semibold">{formatCurrency(paid)}</div>
        </div>
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-4">
          <div className="text-xs text-[#666]">Awaiting</div>
          <div className="font-mono-code text-2xl font-semibold">{formatCurrency(sent)}</div>
        </div>
        <div className="rounded-2xl border border-[#fa8e66]/50 bg-[#fa8e66]/10 p-4">
          <div className="text-xs text-[#7b2406]">Overdue</div>
          <div className="font-mono-code text-2xl font-semibold">{formatCurrency(overdue)}</div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e7e7e2] bg-[#fafaf8] text-[11px] uppercase text-[#777]">
            <tr>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Issued</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0eb]">
            {state.invoices.map((inv) => {
              const client = state.clients.find((c) => c.id === inv.clientId);
              return (
                <tr key={inv.id} className="hover:bg-[#fafaf8]">
                  <td className="px-4 py-3">
                    <Link
                      href={`/invoices/${inv.id}`}
                      className="font-mono-code font-semibold underline"
                    >
                      {inv.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#555]">
                    {client?.company ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-mono-code text-xs text-[#666]">
                    {inv.issueDate}
                  </td>
                  <td className="px-4 py-3 font-mono-code text-xs text-[#666]">
                    {inv.dueDate}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={inv.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-mono-code font-semibold">
                    {formatCurrency(inv.totalCents, inv.currency)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
