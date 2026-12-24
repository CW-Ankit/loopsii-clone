"use client";

import React, { useState } from "react";
import { FileSignature, Plus, Share2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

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
        body: JSON.stringify({ status: active.status === "signed" ? "signed" : "shared", clientVisible: true }),
      });
      await refresh();
      notify(`${kind === "sign" ? "Signature" : "Preview"} link sent to Outbox`, "success");
      setOutboxOpen(true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">
            Documents, Proposals &amp; Agreements
          </h1>
          <p className="text-sm text-[#66665f]">
            Draft scope, collect e-signatures, and share read-only previews.
          </p>
        </div>
        <form onSubmit={createDoc} className="flex items-center gap-2">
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

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-2">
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

        <div className="lg:col-span-2">
          {active && (
            <DocEditor
              key={active.id}
              doc={active}
              onShare={shareDoc}
              onSave={async (content, amountCents) => {
                await fetch(`/api/documents/${active.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ content, amountCents }),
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
    signedBy: string | null;
    signedAt: string | null;
  };
  onSave: (content: string, amountCents: number) => Promise<void>;
  onShare: (kind: "sign" | "preview") => Promise<void>;
}) {
  const [content, setContent] = useState(doc.content);
  const [amountDollars, setAmountDollars] = useState(String(doc.amountCents / 100));

  return (
    <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">{doc.title}</h2>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge value={doc.status} />
            <span className="text-xs text-[#666] capitalize">{doc.type}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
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

      {doc.signedBy && (
        <div className="rounded-xl border border-[#9cc423] bg-[#c4f041]/25 px-3.5 py-2 text-xs text-black">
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
      )}

      <div className="flex items-center gap-2 text-xs">
        <span className="text-[#666]">Fee / Amount (USD):</span>
        <input
          type="number"
          value={amountDollars}
          onChange={(e) => setAmountDollars(e.target.value)}
          className="w-28 rounded-lg border border-[#e7e7e2] bg-[#fafaf8] px-2.5 py-1 font-mono-code"
        />
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={14}
        className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-4 font-mono-code text-xs leading-relaxed outline-none focus:border-black"
      />

      <div className="flex justify-end">
        <button
          onClick={() =>
            onSave(content, Math.round(Number(amountDollars || 0) * 100))
          }
          className="rounded-xl bg-black px-5 py-2 text-xs font-semibold text-white"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
