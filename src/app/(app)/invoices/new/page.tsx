"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatCurrency } from "@/lib/utils";

export default function NewInvoicePage() {
  const router = useRouter();
  const { state, refresh, notify } = useWorkspace();
  const [clientId, setClientId] = useState(state?.clients[0]?.id ?? "");
  const [projectId, setProjectId] = useState(state?.projects[0]?.id ?? "");
  const [taxPercent, setTaxPercent] = useState(0);
  const [notes, setNotes] = useState("Thank you for your business!");
  const [selectedTimeIds, setSelectedTimeIds] = useState<string[]>([]);
  const [items, setItems] = useState([
    { description: "Design & engineering sprint", quantity: 1, unitDollars: 1500 },
  ]);

  if (!state) return null;

  const unbilled = state.timeEntries.filter((t) => t.billable && !t.invoicedId);
  const subtotalCents = items.reduce(
    (s, i) => s + Math.round(i.quantity * i.unitDollars * 100),
    0
  );
  const totalCents = Math.round(subtotalCents * (1 + taxPercent / 100));

  const toggleTime = (id: string) => {
    const entry = unbilled.find((u) => u.id === id);
    if (!entry) return;
    if (selectedTimeIds.includes(id)) {
      setSelectedTimeIds((prev) => prev.filter((x) => x !== id));
    } else {
      setSelectedTimeIds((prev) => [...prev, id]);
      setItems((prev) => [
        ...prev,
        {
          description: entry.description,
          quantity: Number((entry.durationSeconds / 3600).toFixed(2)),
          unitDollars: entry.hourlyRateCents / 100,
        },
      ]);
    }
  };

  const submit = async (status: "draft" | "sent") => {
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId,
        projectId,
        status,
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
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href="/invoices"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66665f] hover:text-black"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Invoices
      </Link>

      <h1 className="text-2xl font-semibold tracking-[-0.03em]">New Invoice</h1>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-[#555]">Client</label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            >
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company} — {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-[#555]">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            >
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {unbilled.length > 0 && (
          <div className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3.5 space-y-2">
            <div className="text-xs font-semibold">Import Unbilled Time Entries</div>
            <div className="flex flex-wrap gap-2">
              {unbilled.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleTime(u.id)}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    selectedTimeIds.includes(u.id)
                      ? "border-[#9cc423] bg-[#c4f041]/40 text-black font-semibold"
                      : "border-[#e7e7e2] bg-white text-[#555]"
                  }`}
                >
                  + {u.description} ({(u.durationSeconds / 3600).toFixed(1)}h)
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs font-semibold">Line Items</div>
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={item.description}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x))
                  )
                }
                className="col-span-6 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.25"
                value={item.quantity}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, quantity: Number(e.target.value) } : x
                    )
                  )
                }
                className="col-span-2 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm font-mono-code"
              />
              <input
                type="number"
                value={item.unitDollars}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x, i) =>
                      i === idx ? { ...x, unitDollars: Number(e.target.value) } : x
                    )
                  )
                }
                className="col-span-3 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm font-mono-code"
              />
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="col-span-1 text-[#888] hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setItems((prev) => [...prev, { description: "", quantity: 1, unitDollars: 0 }])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-[#555] hover:text-black"
          >
            <Plus className="h-3.5 w-3.5" /> Add line item
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 pt-3 border-t border-[#f0f0eb]">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 text-xs"
            placeholder="Payment instructions or notes"
          />
          <div className="space-y-2 text-right">
            <div className="text-xs text-[#666]">
              Subtotal:{" "}
              <span className="font-mono-code font-semibold text-black">
                {formatCurrency(subtotalCents)}
              </span>
            </div>
            <div className="flex items-center justify-end gap-2 text-xs text-[#666]">
              <span>Tax %</span>
              <input
                type="number"
                value={taxPercent}
                onChange={(e) => setTaxPercent(Number(e.target.value))}
                className="w-16 rounded-lg border border-[#e7e7e2] px-2 py-1 text-right font-mono-code"
              />
            </div>
            <div className="text-xl font-mono-code font-semibold pt-1">
              Total: {formatCurrency(totalCents)}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={() => submit("draft")}
            className="rounded-xl border border-[#e7e7e2] bg-white px-4 py-2 text-xs font-semibold"
          >
            Save Draft
          </button>
          <button
            onClick={() => submit("sent")}
            className="rounded-xl bg-[#c4f041] px-5 py-2 text-xs font-semibold text-black"
          >
            Create &amp; Send to Outbox
          </button>
        </div>
      </div>
    </div>
  );
}
