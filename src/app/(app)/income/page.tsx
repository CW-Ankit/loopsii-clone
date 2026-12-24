"use client";

import React from "react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatCurrency } from "@/lib/utils";

export default function IncomePage() {
  const { state } = useWorkspace();
  if (!state) return null;

  const paid = state.invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.totalCents, 0);
  const pipeline = state.invoices
    .filter((i) => i.status !== "paid")
    .reduce((s, i) => s + i.totalCents, 0);
  const goal = state.workspace.monthlyIncomeGoalCents;
  const pct = Math.min(100, Math.round((paid / Math.max(1, goal)) * 100));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">Income &amp; Goals</h1>
        <p className="text-sm text-[#66665f]">
          Track collected revenue against your monthly target (preview from Loop 3).
        </p>
      </div>

      <div className="rounded-3xl border border-[#e7e7e2] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-xs text-[#66665f]">Collected toward monthly goal</div>
            <div className="font-mono-code text-4xl font-semibold mt-1">
              {formatCurrency(paid)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#66665f]">Target</div>
            <div className="font-mono-code text-xl font-semibold">
              {formatCurrency(goal)}
            </div>
          </div>
        </div>
        <div className="h-4 rounded-full bg-[#f0f0eb] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#c4f041] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-[#666]">
          <span>{pct}% collected</span>
          <span>{formatCurrency(pipeline)} in open invoices</span>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
        <h2 className="text-sm font-semibold">Client Revenue Breakdown</h2>
        {state.clients.map((c) => {
          const total = state.invoices
            .filter((i) => i.clientId === c.id)
            .reduce((s, i) => s + i.totalCents, 0);
          return (
            <div key={c.id} className="flex items-center justify-between text-sm py-2 border-b border-[#f0f0eb] last:border-0">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                <span className="font-medium">{c.company}</span>
              </div>
              <span className="font-mono-code font-semibold">{formatCurrency(total)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
