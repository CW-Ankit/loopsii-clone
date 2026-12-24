"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Receipt, Sparkles } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

export default function BriefDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, refresh, notify } = useWorkspace();
  const meeting = state?.meetings.find((m) => m.id === id);
  const [briefText, setBriefText] = useState(meeting?.brief ?? "");

  if (!state || !meeting) {
    return (
      <div className="space-y-2">
        <Link href="/meetings" className="text-sm underline">
          ← Back to meetings
        </Link>
        <p className="text-sm text-[#666]">Pre-meeting brief not found.</p>
      </div>
    );
  }

  const client = state.clients.find((c) => c.id === meeting.clientId);
  const openTasks = state.tasks.filter(
    (t) => t.projectId === meeting.projectId && t.status !== "done"
  );
  const clientInvoices = state.invoices.filter((i) => i.clientId === meeting.clientId);

  const saveBrief = async () => {
    await fetch(`/api/meetings/${meeting.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brief: briefText }),
    });
    await refresh();
    notify("Pre-meeting brief saved", "success");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/meetings/${meeting.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66665f] hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Open Full Meeting
        </Link>
        <StatusBadge value={meeting.status} />
      </div>

      <div className="rounded-3xl border border-[#8ac8e6]/60 bg-[#bce6fa]/25 p-6 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#0f3f58]">
          <Sparkles className="h-3.5 w-3.5" /> Pre-Meeting Brief
        </div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em] text-black">
          {meeting.title}
        </h1>
        <p className="text-xs text-[#1f4961] flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(meeting.scheduledAt).toLocaleString()} · {client?.company ?? "Internal"}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold">Open Project Tasks ({openTasks.length})</h2>
          {openTasks.length === 0 ? (
            <p className="text-xs text-[#777]">All caught up on this project.</p>
          ) : (
            openTasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between text-xs py-1.5 border-b border-[#f0f0eb] last:border-0">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#999]" />
                  {t.title}
                </span>
                <StatusBadge value={t.priority} />
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <Receipt className="h-4 w-4" /> Invoice Snapshot
          </h2>
          {clientInvoices.length === 0 ? (
            <p className="text-xs text-[#777]">No invoices for this client yet.</p>
          ) : (
            clientInvoices.map((inv) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}`}
                className="flex items-center justify-between text-xs py-1.5 border-b border-[#f0f0eb] last:border-0 hover:underline"
              >
                <span className="font-mono-code font-semibold">{inv.number}</span>
                <div className="flex items-center gap-2">
                  <StatusBadge value={inv.status} />
                  <span className="font-mono-code">{formatCurrency(inv.totalCents)}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
        <h2 className="text-sm font-semibold">Brief Notes &amp; Talking Points</h2>
        <textarea
          value={briefText}
          onChange={(e) => setBriefText(e.target.value)}
          rows={6}
          className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3.5 text-sm leading-relaxed outline-none focus:border-black"
        />
        <div className="flex justify-end">
          <button
            onClick={saveBrief}
            className="rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
          >
            Save Brief
          </button>
        </div>
      </div>
    </div>
  );
}
