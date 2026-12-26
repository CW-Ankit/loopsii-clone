"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatCurrency } from "@/lib/utils";

/* NOTE: Unlike live Loopsii /invoices/new, this does NOT auto-create empty Draft rows on load. */
export default function NewInvoicePage() {
  const router = useRouter();
  const { state, refresh, notify } = useWorkspace();
  const [clientId, setClientId] = useState(state?.clients[0]?.id ?? "");
  const [projectId, setProjectId] = useState(state?.projects[0]?.id ?? "");
  const [poReference, setPoReference] = useState("");
  const [servicePeriod, setServicePeriod] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [taxPercent, setTaxPercent] = useState(state?.workspace.defaultTaxRate ?? 0);
  const [notes, setNotes] = useState("Payment due within 14 days. Thank you for your business!");
  const [selectedTimeIds, setSelectedTimeIds] = useState<string[]>([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [items, setItems] = useState([
    { description: "Design & engineering sprint", quantity: 1, unitDollars: 1500 },
  ]);

  if (!state) return null;

  const client = state.clients.find((c) => c.id === clientId);
  const unbilled = state.timeEntries.filter(
    (t) => t.billable && !t.invoicedId && (!projectId || t.projectId === projectId)
  );
  const unbilledSecs = unbilled.reduce((s, u) => s + u.durationSeconds, 0);

  const subtotalCents = items.reduce(
    (s, i) => s + Math.round(i.quantity * i.unitDollars * 100),
    0
  );
  const discountCents = Math.round(subtotalCents * (Math.max(0, Math.min(100, discountPercent)) / 100));
  const afterDiscountCents = subtotalCents - discountCents;
  const taxCents = Math.round(afterDiscountCents * (Math.max(0, taxPercent) / 100));
  const totalCents = afterDiscountCents + taxCents;

  const addSelectedEntries = (asOneLine: boolean) => {
    const chosen = unbilled.filter((u) =>
      selectedTimeIds.length > 0 ? selectedTimeIds.includes(u.id) : true
    );
    if (chosen.length === 0) return;
    if (asOneLine) {
      const hrs = chosen.reduce((s, u) => s + u.durationSeconds, 0) / 3600;
      const rate = chosen[0].hourlyRateCents / 100;
      setItems((prev) => [
        ...prev,
        { description: `Tracked project hours (${chosen.length} entries)`, quantity: Number(hrs.toFixed(2)), unitDollars: rate },
      ]);
    } else {
      setItems((prev) => [
        ...prev,
        ...chosen.map((u) => ({
          description: u.description,
          quantity: Number((u.durationSeconds / 3600).toFixed(2)),
          unitDollars: u.hourlyRateCents / 100,
        })),
      ]);
    }
    setSelectedTimeIds(chosen.map((c) => c.id));
    setReviewOpen(false);
    notify(`Added ${chosen.length} unbilled time entries`, "success");
  };

  const submit = async (status: "draft" | "sent") => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          projectId,
          status,
          poReference,
          servicePeriod,
          discountPercent,
          taxPercent,
          notes,
          timeEntryIds: selectedTimeIds,
          lineItems: items.map((i) => ({
            description: i.description,
            quantity: i.quantity,
            unitPriceCents: Math.round(i.unitDollars * 100),
          })),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        await refresh();
        notify(`Invoice ${created.number} created`, "success");
        router.push(`/invoices/${created.id}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/documents?type=invoice"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Invoices
        </Link>
        <div className="flex items-center gap-2">
          <button
            disabled={submitting}
            onClick={() => submit("draft")}
            className="rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-4 py-1.5 text-xs font-semibold hover:bg-[var(--app-surface-hover)] disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            disabled={submitting}
            onClick={() => submit("sent")}
            className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f] disabled:opacity-50"
          >
            Create &amp; Send
          </button>
        </div>
      </div>

      {/* Split-Pane Editor + Live Preview */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-5">
          <h1 className="text-lg font-semibold text-[var(--app-label-primary)]">New invoice</h1>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div>
              <label className="text-[11px] text-[var(--app-ink-subtle)]">Client</label>
              <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2">
                <option value="">Select client</option>
                {state.clients.map((c) => <option key={c.id} value={c.id}>{c.company} — {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-[var(--app-ink-subtle)]">Project</label>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2">
                <option value="">Select project</option>
                {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-[var(--app-ink-subtle)]">PO / reference</label>
              <input value={poReference} onChange={(e) => setPoReference(e.target.value)} placeholder="Client's PO no." className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2" />
            </div>
            <div>
              <label className="text-[11px] text-[var(--app-ink-subtle)]">Service period</label>
              <input value={servicePeriod} onChange={(e) => setServicePeriod(e.target.value)} placeholder="e.g. Dec 2026" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2" />
            </div>
          </div>

          {/* Unbilled time bar matching live Loopsii */}
          {unbilled.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dff760]/40 bg-[#dff760]/10 px-3.5 py-2.5 text-xs">
              <span>
                <strong className="text-[var(--app-label-primary)]">
                  {Math.floor(unbilledSecs / 3600)}h {Math.round((unbilledSecs % 3600) / 60)}m of unbilled time
                </strong>{" "}
                <span className="text-[var(--app-ink-subtle)]">· Add tracked hours from this project</span>
              </span>
              <button type="button" onClick={() => setReviewOpen(true)} className="rounded-full bg-[#dff760] px-3 py-1 font-semibold text-[#1b1715]">
                Review
              </button>
            </div>
          )}

          {/* Items */}
          <div className="space-y-2 text-xs">
            <div className="font-semibold text-[var(--app-label-primary)]">Items</div>
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  value={item.description}
                  placeholder="What was the work?"
                  onChange={(e) =>
                    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))
                  }
                  className="col-span-6 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2"
                />
                <input
                  type="number"
                  step="0.25"
                  value={item.quantity}
                  onChange={(e) =>
                    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, quantity: Number(e.target.value) } : x)))
                  }
                  className="col-span-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-2 font-mono-code"
                />
                <input
                  type="number"
                  value={item.unitDollars}
                  onChange={(e) =>
                    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, unitDollars: Number(e.target.value) } : x)))
                  }
                  className="col-span-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-2 font-mono-code"
                />
                <button type="button" onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))} className="col-span-1 flex justify-center text-[var(--app-ink-subtle)] hover:text-[#f03a23]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => setItems((prev) => [...prev, { description: "", quantity: 1, unitDollars: 0 }])} className="inline-flex items-center gap-1 font-medium text-[var(--app-accent-text)] hover:underline">
              <Plus className="h-3.5 w-3.5" /> Add item
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 pt-3 border-t border-[var(--app-border)] text-xs">
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Payment instructions, bank details..." className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3" />
            <div className="space-y-2 text-right">
              <div className="flex items-center justify-end gap-2">
                <span className="text-[var(--app-ink-subtle)]">Discount %</span>
                <input type="number" min={0} max={100} value={discountPercent} onChange={(e) => setDiscountPercent(Number(e.target.value))} className="w-16 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-1 text-right font-mono-code" />
              </div>
              <div className="flex items-center justify-end gap-2">
                <span className="text-[var(--app-ink-subtle)]">Tax % (after discount)</span>
                <input type="number" min={0} value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} className="w-16 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-1 text-right font-mono-code" />
              </div>
            </div>
          </div>
        </div>

        {/* Live Light Paper Preview Pane (lightweight HTML, zero PDF webview hang!) */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--app-border)] bg-white text-[#111] p-6 space-y-5 shadow-xl h-fit">
          <div className="flex items-start justify-between text-xs">
            <div>
              <div className="font-semibold text-sm">{state.workspace.businessName || state.user.name}</div>
              <div className="text-[#666]">{state.workspace.businessEmail || state.user.email}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-[#888]">Amount due</div>
              <div className="font-mono-code text-2xl font-semibold">{formatCurrency(totalCents)}</div>
            </div>
          </div>

          <div className="border-y border-[#eee] py-3 text-xs flex justify-between">
            <div>
              <div className="text-[10px] uppercase text-[#888]">Billed to</div>
              <div className="font-semibold">{client?.company ?? "Select a client"}</div>
              <div className="text-[#666]">{client?.email}</div>
            </div>
            <div className="text-right text-[#666]">
              <div>Terms: Payment 14 days</div>
              {poReference && <div>PO: {poReference}</div>}
              {servicePeriod && <div>Period: {servicePeriod}</div>}
            </div>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#eee] text-[10px] uppercase text-[#888]">
              <tr>
                <th className="py-1.5">Description</th>
                <th className="py-1.5 text-right">Qty</th>
                <th className="py-1.5 text-right">Rate</th>
                <th className="py-1.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5f5f5]">
              {items.map((it, i) => (
                <tr key={i}>
                  <td className="py-2">{it.description || "—"}</td>
                  <td className="py-2 text-right font-mono-code">{it.quantity}</td>
                  <td className="py-2 text-right font-mono-code">{formatCurrency(Math.round(it.unitDollars * 100))}</td>
                  <td className="py-2 text-right font-mono-code font-medium">{formatCurrency(Math.round(it.quantity * it.unitDollars * 100))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-[#eee] pt-3 space-y-1 text-xs text-right">
            <div className="flex justify-between text-[#666]"><span>Subtotal</span><span className="font-mono-code">{formatCurrency(subtotalCents)}</span></div>
            {discountPercent > 0 && (
              <div className="flex justify-between text-[#666]"><span>Discount ({discountPercent}%)</span><span className="font-mono-code">-{formatCurrency(discountCents)}</span></div>
            )}
            {taxPercent > 0 && (
              <div className="flex justify-between text-[#666]"><span>Tax ({taxPercent}%)</span><span className="font-mono-code">{formatCurrency(taxCents)}</span></div>
            )}
            <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#eee]">
              <span>Total</span><span className="font-mono-code">{formatCurrency(totalCents)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Unbilled Tracked Time Modal */}
      {reviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setReviewOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Add unbilled tracked time" onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Add unbilled tracked time</h2>
              <button onClick={() => setReviewOpen(false)} className="rounded-lg p-1 hover:bg-[var(--app-surface-hover)]"><X className="h-4 w-4" /></button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1.5 text-xs">
              {unbilled.map((u) => {
                const checked = selectedTimeIds.includes(u.id);
                return (
                  <label key={u.id} className="flex items-center justify-between rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 cursor-pointer">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedTimeIds((prev) =>
                            checked ? prev.filter((x) => x !== u.id) : [...prev, u.id]
                          )
                        }
                      />
                      <span>{u.description}</span>
                    </span>
                    <span className="font-mono-code text-[var(--app-ink-subtle)]">{(u.durationSeconds / 3600).toFixed(2)}h</span>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => addSelectedEntries(true)} className="rounded-full border border-[var(--app-border-strong)] px-3.5 py-1.5 text-xs font-medium">Add as one line</button>
              <button onClick={() => addSelectedEntries(false)} className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]">Add to invoice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
