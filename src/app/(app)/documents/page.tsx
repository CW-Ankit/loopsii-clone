"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FileSignature,
  FileText,
  MoreVertical,
  Plus,
  Printer,
  Search,
  Share2,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import {
  GlyphArch,
  GlyphAsterisk,
  GlyphBowtie,
  GlyphInfinitySolid,
  GlyphPulse,
  GlyphSpire,
} from "@/components/LoopsiiGeometricGlyphs";
import type { DocumentLineItem } from "@/lib/types";
import { cn, formatCurrency, makeToken } from "@/lib/utils";

type DocFilterKey = "all" | "invoice" | "proposal" | "estimate" | "agreement" | "note";

interface RowItem {
  id: string;
  kind: "invoice" | "doc";
  docType: DocFilterKey;
  title: string;
  status: string;
  projectId: string | null;
  clientId: string | null;
  amountCents: number;
  updatedAt: string;
  href?: string;
}

const SUMMARY_CARDS: Array<{
  key: DocFilterKey;
  label: string;
  topAccent: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "all", label: "All documents", topAccent: "#8a8a8a", Icon: GlyphInfinitySolid },
  { key: "invoice", label: "Invoices", topAccent: "#c6e22f", Icon: GlyphPulse },
  { key: "proposal", label: "Proposals", topAccent: "#9ec3d5", Icon: GlyphAsterisk },
  { key: "estimate", label: "Estimates", topAccent: "#aac2aa", Icon: GlyphBowtie },
  { key: "agreement", label: "Agreements", topAccent: "#f3bd77", Icon: GlyphArch },
  { key: "note", label: "Docs", topAccent: "#51bd4f", Icon: GlyphSpire },
];

export default function DocumentsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[var(--app-ink-subtle)]">Loading documents...</div>}>
      <DocumentsPageInner />
    </Suspense>
  );
}

function DocumentsPageInner() {
  const searchParams = useSearchParams();
  const initialType = (searchParams.get("type") as DocFilterKey | null) ?? "all";
  const { state, refresh, notify, setOutboxOpen, setQuickCreateModal } = useWorkspace();
  const [filterType, setFilterType] = useState<DocFilterKey>(
    ["all", "invoice", "proposal", "estimate", "agreement", "note"].includes(initialType)
      ? initialType
      : "all"
  );
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const rows: RowItem[] = useMemo(() => {
    if (!state) return [];
    const invRows: RowItem[] = state.invoices.map((inv) => ({
      id: inv.id,
      kind: "invoice",
      docType: "invoice",
      title: `Invoice ${inv.number}`,
      status: inv.status,
      projectId: inv.projectId,
      clientId: inv.clientId,
      amountCents: inv.totalCents,
      updatedAt: inv.createdAt,
      href: `/invoices/${inv.id}`,
    }));
    const docRows: RowItem[] = state.documents.map((d) => ({
      id: d.id,
      kind: "doc",
      docType: d.type === "brief" ? "note" : (d.type as DocFilterKey),
      title: d.title,
      status: d.status,
      projectId: d.projectId,
      clientId: d.clientId,
      amountCents: d.amountCents,
      updatedAt: d.updatedAt,
    }));
    return [...invRows, ...docRows].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
  }, [state]);

  if (!state) return null;

  const q = search.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      (filterType === "all" || r.docType === filterType) &&
      (!projectFilter || r.projectId === projectFilter) &&
      (!clientFilter || r.clientId === clientFilter) &&
      (!q || r.title.toLowerCase().includes(q))
  );

  const countFor = (k: DocFilterKey) =>
    k === "all" ? rows.length : rows.filter((r) => r.docType === k).length;

  const activeDoc = selectedDocId
    ? state.documents.find((d) => d.id === selectedDocId) ?? null
    : null;

  const shareDoc = async (kind: "sign" | "preview") => {
    if (!activeDoc) return;
    const client = state.clients.find((c) => c.id === activeDoc.clientId);
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        targetId: activeDoc.id,
        label: activeDoc.title,
        toEmail: client?.email ?? "client@example.com",
      }),
    });
    if (res.ok) {
      await fetch(`/api/documents/${activeDoc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: activeDoc.status === "signed" ? "signed" : "shared",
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
      {/* Top Filter Toolbar matching live Loopsii */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--app-ink-subtle)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] pl-9 pr-3 py-1.5 text-xs text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none focus:border-[#dff760]"
            />
          </div>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs text-[var(--app-ink-muted)]"
          >
            <option value="">All projects</option>
            {state.projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs text-[var(--app-ink-muted)]"
          >
            <option value="">All clients</option>
            {state.clients.map((c) => (
              <option key={c.id} value={c.id}>{c.company}</option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setQuickCreateModal("document")}
          className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-4 text-xs font-medium text-[var(--app-label-primary)] hover:bg-[var(--app-surface-hover)] transition"
        >
          <Plus className="h-3.5 w-3.5" /> New document
        </button>
      </div>

      {/* 6 Large Summary Filter Cards (matching screenshot 1-to-1) */}
      <div className="no-print grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {SUMMARY_CARDS.map(({ key, label, topAccent, Icon }) => {
          const active = filterType === key;
          return (
            <button
              key={key}
              onClick={() => setFilterType(key)}
              style={{
                background: active
                  ? "var(--app-card-active-bg)"
                  : `radial-gradient(120% 24px at 50% 0%, ${topAccent}33, transparent 70%), var(--app-surface-secondary)`,
                color: active ? "var(--app-card-active-ink)" : "var(--app-label-primary)",
              }}
              className={cn(
                "relative overflow-hidden flex h-[106px] flex-col justify-between rounded-2xl border p-3.5 text-left transition cursor-pointer",
                active
                  ? "border-transparent"
                  : "border-[var(--app-border)] hover:border-[var(--app-border-strong)]"
              )}
            >
              {!active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-[1px] opacity-70"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${topAccent}, transparent)`,
                  }}
                />
              )}
              <span
                className={cn(
                  "text-[12px] font-medium leading-tight",
                  active ? "opacity-80" : "text-[var(--app-ink-muted)]"
                )}
              >
                {label}
              </span>
              <div className="flex items-end justify-between gap-2">
                <span className="text-[28px] font-semibold leading-none tracking-[-0.03em]">
                  {countFor(key)}
                </span>
                <Icon
                  className={cn(
                    "h-7 w-9",
                    active ? "opacity-90" : "text-[var(--app-ink-subtle)]/65"
                  )}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating Rounded Table Rows matching live Loopsii */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-16 px-4 text-center space-y-2">
          <div className="text-sm font-semibold text-[var(--app-label-primary)]">
            Nothing here yet
          </div>
          <p className="text-xs text-[var(--app-ink-subtle)] max-w-sm mx-auto">
            Estimates, proposals, agreements, docs and invoices from every project show up here.
          </p>
          <button
            onClick={() => setQuickCreateModal("document")}
            className="mt-2 inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715]"
          >
            <Plus className="h-3.5 w-3.5" /> Create your first document
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Column headers */}
          <div className="grid grid-cols-12 px-4 py-1 text-[11px] font-medium text-[var(--app-ink-subtle)]">
            <span className="col-span-5">Name</span>
            <span className="col-span-2">Status</span>
            <span className="col-span-2 hidden sm:block">Project</span>
            <span className="col-span-1 text-right">Amount</span>
            <span className="col-span-2 text-right hidden sm:block">Last updates</span>
          </div>

          {filtered.map((row) => {
            const proj = state.projects.find((p) => p.id === row.projectId);
            const inner = (
              <>
                <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                  <FileText className="h-3.5 w-3.5 text-[var(--app-ink-subtle)] shrink-0" />
                  <span className="truncate text-[13px] font-medium text-[var(--app-label-primary)]">
                    {row.title}
                  </span>
                </div>
                <div className="col-span-2">
                  <StatusBadge value={row.status} />
                </div>
                <div className="col-span-2 hidden sm:block">
                  <span className="inline-block max-w-full truncate rounded-full border border-dashed border-[var(--app-border-strong)] px-2.5 py-0.5 text-[11px] text-[var(--app-ink-muted)]">
                    {proj?.name ?? "Select project"}
                  </span>
                </div>
                <div className="col-span-1 text-right font-mono-code text-xs font-medium text-[var(--app-label-primary)]">
                  {formatCurrency(row.amountCents)}
                </div>
                <div className="col-span-2 hidden sm:flex items-center justify-end gap-2 text-[11px] text-[var(--app-ink-subtle)]">
                  <span suppressHydrationWarning>
                    {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(row.updatedAt))}
                  </span>
                  <MoreVertical className="h-3.5 w-3.5 opacity-60" />
                </div>
              </>
            );
            return row.href ? (
              <Link
                key={`${row.kind}-${row.id}`}
                href={row.href}
                className="grid grid-cols-12 items-center gap-2 rounded-2xl border border-[var(--app-border)]/70 bg-[var(--app-surface-secondary)] px-4 py-3 hover:border-[var(--app-border-strong)] transition"
              >
                {inner}
              </Link>
            ) : (
              <button
                key={`${row.kind}-${row.id}`}
                onClick={() => setSelectedDocId(row.id)}
                className="grid w-full grid-cols-12 items-center gap-2 rounded-2xl border border-[var(--app-border)]/70 bg-[var(--app-surface-secondary)] px-4 py-3 text-left hover:border-[var(--app-border-strong)] transition"
              >
                {inner}
              </button>
            );
          })}
        </div>
      )}

      {/* Slide-over Document Editor */}
      {activeDoc && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
          onClick={() => setSelectedDocId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-2xl overflow-y-auto border-l border-[var(--app-border)] bg-[var(--app-surface)] p-6 space-y-5 shadow-2xl"
          >
            <DocEditor
              key={activeDoc.id}
              doc={activeDoc}
              onClose={() => setSelectedDocId(null)}
              onShare={shareDoc}
              onSave={async (content, amountCents, lineItems, meta) => {
                await fetch(`/api/documents/${activeDoc.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ content, amountCents, lineItems, ...(meta ?? {}) }),
                });
                await refresh();
                notify(meta?.addComment ? "Comment posted" : "Document saved", "success");
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const COVER_SWATCHES = [
  { name: "Lime", color: "#dff760" },
  { name: "Lilac", color: "#dcd0ff" },
  { name: "Yellow", color: "#f8ea8c" },
  { name: "Sage", color: "#aac2aa" },
  { name: "Apricot", color: "#f3bd77" },
];

function DocEditor({
  doc,
  onClose,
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
    coverColor?: string;
    footerLeft?: string;
    footerRight?: string;
    comments?: Array<{ id: string; authorName: string; body: string; createdAt: string }>;
    signedBy: string | null;
    signedAt: string | null;
    signatureHash?: string | null;
  };
  onClose: () => void;
  onSave: (
    content: string,
    amountCents: number,
    lineItems: DocumentLineItem[],
    meta?: { status?: string; coverColor?: string; footerLeft?: string; footerRight?: string; addComment?: string }
  ) => Promise<void>;
  onShare: (kind: "sign" | "preview") => Promise<void>;
}) {
  const [subTab, setSubTab] = useState<"document" | "comments">("document");
  const [status, setStatus] = useState(doc.status);
  const [coverColor, setCoverColor] = useState(doc.coverColor ?? "#dff760");
  const [footerLeft, setFooterLeft] = useState(doc.footerLeft ?? doc.title);
  const [footerRight, setFooterRight] = useState(doc.footerRight ?? "");
  const [content, setContent] = useState(doc.content);
  const [commentText, setCommentText] = useState("");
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
    <div className="space-y-4 print-sheet">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--app-label-primary)]">{doc.title}</h2>
          <div className="flex items-center gap-2 mt-1">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-2.5 py-0.5 text-[11px] font-medium"
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="accepted">Accepted</option>
              <option value="changes_requested">Changes requested</option>
              <option value="signed">Signed</option>
            </select>
            <span className="text-xs text-[var(--app-ink-subtle)] capitalize">{doc.type}</span>
          </div>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-[var(--app-surface-hover)]">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Document / Comments Tabs matching live Proposal editor */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--app-border)] pb-2">
        <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5 text-xs">
          {(["document", "comments"] as const).map((t) => (
            <button key={t} onClick={() => setSubTab(t)} className={cn("rounded-full px-3 py-1 font-medium capitalize", subTab === t ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]" : "text-[var(--app-ink-subtle)]")}>
              {t}{t === "comments" && (doc.comments?.length ?? 0) > 0 ? ` (${doc.comments?.length})` : ""}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1 text-xs font-medium hover:bg-[var(--app-surface-hover)]">
            <Printer className="h-3 w-3" /> PDF
          </button>
          <button onClick={() => onShare("preview")} className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1 text-xs font-medium hover:bg-[var(--app-surface-hover)]">
            <Share2 className="h-3 w-3" /> Share
          </button>
          <button onClick={() => onShare("sign")} className="inline-flex items-center gap-1 rounded-full bg-[#dff760] px-3 py-1 text-xs font-semibold text-[#1b1715]">
            <FileSignature className="h-3 w-3" /> Signatures
          </button>
        </div>
      </div>

      {subTab === "document" ? (
        <>
          {/* Document Cover Swatches (5 colors matching live Loopsii) */}
          <div className="rounded-xl border border-[var(--app-border)] overflow-hidden">
            <div className="p-4 text-[#1b1715] space-y-2" style={{ background: coverColor }}>
              <div className="text-[10px] font-semibold uppercase tracking-wider opacity-70">Document cover</div>
              <div className="text-lg font-semibold leading-tight">{doc.title}</div>
              <div className="flex justify-between text-[11px] opacity-80 pt-2">
                <span>{footerLeft}</span>
                <span>{footerRight}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--app-surface-secondary)] px-3.5 py-2 text-xs">
              <div className="flex items-center gap-1.5">
                {COVER_SWATCHES.map((sw) => (
                  <button
                    key={sw.name}
                    title={sw.name}
                    type="button"
                    onClick={() => setCoverColor(sw.color)}
                    className={cn("h-5 w-5 rounded-full border-2", coverColor === sw.color ? "border-white scale-110" : "border-transparent")}
                    style={{ background: sw.color }}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                <input value={footerLeft} onChange={(e) => setFooterLeft(e.target.value)} placeholder="Footer left" className="w-28 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-1 text-[10.5px]" />
                <input value={footerRight} onChange={(e) => setFooterRight(e.target.value)} placeholder="Footer right" className="w-28 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-1 text-[10.5px]" />
              </div>
            </div>
          </div>

      {doc.signedBy && (
        <div className="rounded-xl border border-[#dff760]/40 bg-[#dff760]/10 px-4 py-3 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--app-accent-text)]">
            <ShieldCheck className="h-4 w-4" /> Verified E-Signature Audit Trail
          </div>
          <div className="text-[var(--app-ink-muted)]">
            Signed by <strong className="text-[var(--app-label-primary)]">{doc.signedBy}</strong>
          </div>
          {doc.signatureHash && (
            <div className="font-mono-code text-[10px] text-[var(--app-ink-subtle)] break-all">
              SHA-256: {doc.signatureHash}
            </div>
          )}
        </div>
      )}

      <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--app-ink-subtle)]">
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
            className="text-xs font-semibold text-[var(--app-accent-text)] hover:underline"
          >
            + Add Line Item
          </button>
        </div>

        {lineItems.length === 0 ? (
          <p className="text-xs text-[var(--app-ink-subtle)]">No line items yet.</p>
        ) : (
          <div className="space-y-2">
            {lineItems.map((it) => (
              <div key={it.id} className="grid grid-cols-12 gap-2 items-center text-xs">
                <input
                  value={it.description}
                  onChange={(e) => updateItem(it.id, { description: e.target.value })}
                  className="col-span-6 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1.5"
                />
                <input
                  type="number"
                  min={1}
                  value={it.quantity}
                  onChange={(e) => updateItem(it.id, { quantity: Math.max(1, Number(e.target.value || 1)) })}
                  className="col-span-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-1.5 font-mono-code"
                />
                <input
                  type="number"
                  min={0}
                  value={it.unitPriceCents / 100}
                  onChange={(e) => updateItem(it.id, { unitPriceCents: Math.max(0, Math.round(Number(e.target.value || 0) * 100)) })}
                  className="col-span-3 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-1.5 font-mono-code"
                />
                <button
                  type="button"
                  onClick={() => setLineItems((prev) => prev.filter((x) => x.id !== it.id))}
                  className="col-span-1 flex justify-center text-[var(--app-ink-subtle)] hover:text-[#f03a23]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between border-t border-[var(--app-border)] pt-2.5 text-sm font-semibold">
          <span>Total Estimate</span>
          <span className="font-mono-code">{formatCurrency(computedTotal)}</span>
        </div>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={11}
        className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 font-mono-code text-xs leading-relaxed outline-none focus:border-[#dff760]"
      />

      <div className="flex justify-end">
        <button
          onClick={() =>
            onSave(content, computedTotal, lineItems, {
              status,
              coverColor,
              footerLeft,
              footerRight,
            })
          }
          className="rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715]"
        >
          Save Changes
        </button>
      </div>
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-[var(--app-ink-subtle)]">
            Comment on the whole document — synced with client feedback.
          </p>
          {(doc.comments ?? []).length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--app-border-strong)] py-8 text-center text-xs text-[var(--app-ink-subtle)]">
              No comments yet.
            </div>
          ) : (
            <div className="space-y-2">
              {(doc.comments ?? []).map((c) => (
                <div key={c.id} className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 text-xs">
                  <div className="font-semibold text-[var(--app-label-primary)]">{c.authorName}</div>
                  <p className="text-[var(--app-ink-muted)] mt-0.5">{c.body}</p>
                </div>
              ))}
            </div>
          )}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              await onSave(content, computedTotal, lineItems, { addComment: commentText.trim() });
              setCommentText("");
            }}
            className="flex gap-2"
          >
            <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Comment on the whole document…" className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs" />
            <button className="rounded-full bg-[#dff760] px-4 py-2 text-xs font-semibold text-[#1b1715]">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}
