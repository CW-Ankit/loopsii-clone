"use client";

import React, { useState } from "react";
import { FileSignature, Plus, Printer, Share2, ShieldCheck, Trash2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import type { DocumentLineItem } from "@/lib/types";
import { formatCurrency, makeToken } from "@/lib/utils";

const TEMPLATES: Array<{ label: string; type: "proposal" | "agreement" | "note"; content: string; lines: Array<{ description: string; quantity: number; unitPriceCents: number }> }> = [
  {
    label: "Design Sprint Proposal",
    type: "proposal",
    content: "# Design Sprint Proposal\n\n## Goals\n- Align on user flows and conversion priorities\n- Deliver hi-fi interactive prototype\n\n## Timeline\n2 weeks from kickoff.\n\n## Terms\n50% upfront, 50% on final delivery.",
    lines: [
      { description: "Discovery & IA Workshop", quantity: 1, unitPriceCents: 150000 },
      { description: "Interactive Prototype (Figma)", quantity: 1, unitPriceCents: 350000 },
      { description: "Developer Handoff & QA", quantity: 1, unitPriceCents: 100000 },
    ],
  },
  {
    label: "Monthly Retainer Agreement",
    type: "agreement",
    content: "# Monthly Retainer Agreement\n\n## Scope\nUp to 20 hours/month of design, frontend development, and async support.\n\n## Billing\nBilled on the 1st of each month, Net 15.\n\n## IP & Confidentiality\nAll work product transfers upon full payment.",
    lines: [{ description: "Monthly Design & Dev Retainer (20 hrs)", quantity: 1, unitPriceCents: 320000 }],
  },
];

export default function DocumentsPage() {
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  const [selectedId, setSelectedId] = useState<string | null>(
    state?.documents[0]?.id ?? null
  );
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<"proposal" | "agreement" | "note">("proposal");

  if (!state) return null;
  const active =
    state.documents.find((d) => d.id === selectedId) ?? state.documents[0] ?? null;

  const createDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        type: newType,
        projectId: state.projects[0]?.id ?? null,
        clientId: state.clients[0]?.id ?? null,
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setNewTitle("");
      await refresh();
      setSelectedId(created.id);
      notify("Document created", "success");
    }
  };

  const createFromTemplate = async (tpl: (typeof TEMPLATES)[number]) => {
    const lineItems = tpl.lines.map((l) => ({ id: makeToken("li"), ...l }));
    const amountCents = lineItems.reduce((s, l) => s + l.quantity * l.unitPriceCents, 0);
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `${tpl.label} — ${state.clients[0]?.company ?? "Client"}`,
        type: tpl.type,
        content: tpl.content,
        amountCents,
        lineItems,
        projectId: state.projects[0]?.id ?? null,
        clientId: state.clients[0]?.id ?? null,
      }),
    });
    if (res.ok) {
      const created = await res.json();
      await refresh();
      setSelectedId(created.id);
      notify(`Created from "${tpl.label}" template`, "success");
    }
  };

  const shareDoc = async (kind: "sign" | "preview") => {
    if (!active) return;
    const client = state.clients.find((c) => c.id === active.clientId);
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        targetId: active.id,
        label: active.title,
        toEmail: client?.email ?? "client@example.com",
      }),
    });
    if (res.ok) {
      await fetch(`/api/documents/${active.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: active.status === "signed" ? "signed" : "shared",
          clientVisible: true,
        }),
      });
      await refresh();
      notify(`${kind === "sign" ? "Signature" : "Preview"} link sent to Outbox`, "success");
      setOutboxOpen(true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">
            Documents, Proposals &amp; Agreements
          </h1>
          <p className="text-sm text-[#66665f]">
            Line-item estimates, templates, printable PDFs, and SHA-256 e-signature audit trails.
          </p>
        </div>
        <form onSubmit={createDoc} className="flex flex-wrap items-center gap-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New document title..."
            className="rounded-xl border border-[#e7e7e2] bg-white px-3 py-2 text-xs outline-none focus:border-black"
          />
          <select
            value={newType}
            onChange={(e) =>
              setNewType(e.target.value as "proposal" | "agreement" | "note")
            }
            className="rounded-xl border border-[#e7e7e2] bg-white px-2.5 py-2 text-xs"
          >
            <option value="proposal">Proposal</option>
            <option value="agreement">Agreement</option>
            <option value="note">Note</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#c4f041] px-3.5 py-2 text-xs font-semibold text-black"
          >
            <Plus className="h-3.5 w-3.5" /> Create
          </button>
        </form>
      </div>

      {/* Quick templates bar */}
      <div className="no-print flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#66665f]">Start from template:</span>
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.label}
            type="button"
            onClick={() => createFromTemplate(tpl)}
            className="rounded-full border border-[#e7e7e2] bg-white px-3 py-1 font-medium text-black hover:border-black transition"
          >
            + {tpl.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="no-print space-y-2">
          {state.documents.map((doc) => (
            <button
              key={doc.id}
              onClick={() => setSelectedId(doc.id)}
              className={`w-full text-left rounded-2xl border p-4 transition space-y-1.5 ${
                active?.id === doc.id
                  ? "border-black bg-white shadow-sm"
                  : "border-[#e7e7e2] bg-[#fafaf8] hover:border-[#bbb]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold truncate">{doc.title}</span>
                <StatusBadge value={doc.status} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#666]">
                <span className="capitalize">{doc.type}</span>
                {doc.amountCents > 0 && (
                  <span className="font-mono-code font-semibold text-black">
                    {formatCurrency(doc.amountCents)}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 print-sheet">
          {active && (
            <DocEditor
              key={active.id}
              doc={active}
              onShare={shareDoc}
              onSave={async (content, amountCents, lineItems) => {
                await fetch(`/api/documents/${active.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ content, amountCents, lineItems }),
                });
                await refresh();
                notify("Document saved", "success");
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function DocEditor({
  doc,
  onSave,
  onShare,
}: {
  doc: {
    id: string;
    title: string;
    type: string;
    status: string;
    content: string;
    amountCents: number;
    lineItems?: DocumentLineItem[];
    signedBy: string | null;
    signedAt: string | null;
    signatureHash?: string | null;
  };
  onSave: (
    content: string,
    amountCents: number,
    lineItems: DocumentLineItem[]
  ) => Promise<void>;
  onShare: (kind: "sign" | "preview") => Promise<void>;
}) {
  const [content, setContent] = useState(doc.content);
  const [lineItems, setLineItems] = useState<DocumentLineItem[]>(
    doc.lineItems ??
      (doc.amountCents > 0
        ? [{ id: makeToken("li"), description: "Project fee", quantity: 1, unitPriceCents: doc.amountCents }]
        : [])
  );

  const computedTotal = lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0
  );

  const updateItem = (id: string, patch: Partial<DocumentLineItem>) => {
    setLineItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  return (
    <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-5 print-sheet">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{doc.title}</h2>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge value={doc.status} />
            <span className="text-xs text-[#666] capitalize">{doc.type}</span>
          </div>
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3 py-1.5 text-xs font-medium hover:border-black"
          >
            <Printer className="h-3.5 w-3.5" /> PDF
          </button>
          <button
            onClick={() => onShare("preview")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3 py-1.5 text-xs font-medium hover:border-black"
          >
            <Share2 className="h-3.5 w-3.5" /> Preview Link
          </button>
          <button
            onClick={() => onShare("sign")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-3 py-1.5 text-xs font-semibold text-black"
          >
            <FileSignature className="h-3.5 w-3.5" /> Request Signature
          </button>
        </div>
      </div>

      {/* E-signature Audit Certificate */}
      {doc.signedBy && (
        <div className="rounded-xl border border-[#9cc423] bg-[#c4f041]/25 px-4 py-3 text-xs text-black space-y-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="h-4 w-4 text-[#4c6f00]" />
            Verified E-Signature Audit Trail
          </div>
          <div>
            Signed by <strong>{doc.signedBy}</strong> on{" "}
            <span suppressHydrationWarning>
              {doc.signedAt
                ? new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: "UTC",
                  }).format(new Date(doc.signedAt)) + " UTC"
                : ""}
            </span>
          </div>
          {doc.signatureHash && (
            <div className="font-mono-code text-[10px] text-[#3a5200] break-all">
              SHA-256: {doc.signatureHash}
            </div>
          )}
        </div>
      )}

      {/* Structured Line-Item Estimate Builder */}
      <div className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#555]">
            Line-Item Estimate
          </span>
          <button
            type="button"
            onClick={() =>
              setLineItems((prev) => [
                ...prev,
                { id: makeToken("li"), description: "Deliverable item", quantity: 1, unitPriceCents: 100000 },
              ])
            }
            className="no-print text-xs font-semibold text-black hover:underline"
          >
            + Add Line Item
          </button>
        </div>

        {lineItems.length === 0 ? (
          <p className="text-xs text-[#777]">No line items yet — click &ldquo;+ Add Line Item&rdquo; for proposal pricing.</p>
        ) : (
          <div className="space-y-2">
            {lineItems.map((it) => (
              <div key={it.id} className="grid grid-cols-12 gap-2 items-center text-xs">
                <input
                  value={it.description}
                  onChange={(e) => updateItem(it.id, { description: e.target.value })}
                  className="col-span-6 rounded-lg border border-[#e7e7e2] bg-white px-2.5 py-1.5"
                />
                <input
                  type="number"
                  min={1}
                  value={it.quantity}
                  onChange={(e) => updateItem(it.id, { quantity: Math.max(1, Number(e.target.value || 1)) })}
                  className="col-span-2 rounded-lg border border-[#e7e7e2] bg-white px-2 py-1.5 font-mono-code"
                />
                <input
                  type="number"
                  min={0}
                  value={it.unitPriceCents / 100}
                  onChange={(e) => updateItem(it.id, { unitPriceCents: Math.max(0, Math.round(Number(e.target.value || 0) * 100)) })}
                  className="col-span-3 rounded-lg border border-[#e7e7e2] bg-white px-2 py-1.5 font-mono-code"
                />
                <button
                  type="button"
                  onClick={() => setLineItems((prev) => prev.filter((x) => x.id !== it.id))}
                  className="no-print col-span-1 flex justify-center text-[#888] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#e7e7e2] pt-2.5 text-sm font-semibold">
          <span>Total Estimate</span>
          <span className="font-mono-code">{formatCurrency(computedTotal)}</span>
        </div>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={12}
        className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-4 font-mono-code text-xs leading-relaxed outline-none focus:border-black"
      />

      <div className="no-print flex justify-end">
        <button
          onClick={() => onSave(content, computedTotal, lineItems)}
          className="rounded-xl bg-black px-5 py-2 text-xs font-semibold text-white hover:bg-black/85"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
