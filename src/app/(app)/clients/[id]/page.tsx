"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Globe, Mail, Phone, Send } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  const [notesDraft, setNotesDraft] = useState<string | null>(null);

  if (!state) return null;

  const client = state.clients.find((c) => c.id === id);
  if (!client) {
    return (
      <div className="space-y-3">
        <Link href="/clients" className="text-sm underline">← Back to clients</Link>
        <p className="text-sm text-[var(--app-ink-subtle)]">Client not found.</p>
      </div>
    );
  }

  const projects = state.projects.filter((p) => p.clientId === client.id);
  const projIds = new Set(projects.map((p) => p.id));
  const invoices = state.invoices.filter((i) => i.clientId === client.id);
  const meetings = state.meetings.filter((m) => m.clientId === client.id);
  const clientActivity = state.activityEvents.filter(
    (a) => a.projectId && projIds.has(a.projectId)
  );
  const totalPaidCents = invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.totalCents, 0);
  const totalSecs = state.timeEntries
    .filter((te) => projIds.has(te.projectId))
    .reduce((s, te) => s + te.durationSeconds, 0);

  const sendPortalLink = async () => {
    const res = await fetch("/api/auth/magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: client.email, kind: "portal" }),
    });
    if (res.ok) {
      await refresh();
      notify("Client portal link sent to Outbox", "success");
      setOutboxOpen(true);
    }
  };

  const saveNotes = async () => {
    if (notesDraft === null) return;
    await fetch(`/api/clients/${client.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: notesDraft }),
    });
    setNotesDraft(null);
    await refresh();
    notify("Client notes saved", "success");
  };

  return (
    <div className="space-y-5">
      <Link
        href="/clients"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Clients
      </Link>

      {/* Header */}
      <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="h-3.5 w-3.5 rounded-full" style={{ background: client.color || "#dff760" }} />
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--app-label-primary)]">
              {client.company}
            </h1>
            <StatusBadge value={client.status} />
          </div>
          <p className="text-sm text-[var(--app-ink-muted)]">{client.name}</p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs text-[var(--app-ink-subtle)]">
            {client.email && (
              <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {client.email}</span>
            )}
            {client.phone && (
              <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {client.phone}</span>
            )}
            {client.website && (
              <a href={client.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
                <Globe className="h-3.5 w-3.5" /> {client.website}
              </a>
            )}
          </div>
        </div>
        <button
          onClick={sendPortalLink}
          className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
        >
          <Send className="h-3.5 w-3.5" /> Send Portal Invite
        </button>
      </div>

      {/* 3 KPIs matching live Loopsii */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4">
          <div className="text-[11px] text-[var(--app-ink-subtle)]">Total paid</div>
          <div className="mt-1 font-mono-code text-xl font-semibold text-[var(--app-label-primary)]">
            {formatCurrency(totalPaidCents)}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4">
          <div className="text-[11px] text-[var(--app-ink-subtle)]">Total time tracked</div>
          <div className="mt-1 font-mono-code text-xl font-semibold text-[var(--app-label-primary)]">
            {Math.floor(totalSecs / 3600)}h {Math.round((totalSecs % 3600) / 60)}m
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4">
          <div className="text-[11px] text-[var(--app-ink-subtle)]">Total Projects</div>
          <div className="mt-1 font-mono-code text-xl font-semibold text-[var(--app-label-primary)]">
            {projects.length}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Projects ({projects.length})</h2>
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.slug}`} className="block rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 hover:border-[var(--app-border-strong)]">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--app-label-primary)]">{p.name}</span>
                <StatusBadge value={p.status} />
              </div>
              <div className="mt-1 text-[11px] text-[var(--app-ink-subtle)]">Due {p.dueDate}</div>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Invoices ({invoices.length})</h2>
          {invoices.map((i) => (
            <Link key={i.id} href={`/invoices/${i.id}`} className="flex items-center justify-between rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 hover:border-[var(--app-border-strong)]">
              <div>
                <div className="text-sm font-medium font-mono-code text-[var(--app-label-primary)]">{i.number}</div>
                <div className="text-[11px] text-[var(--app-ink-subtle)]">Due {i.dueDate}</div>
              </div>
              <div className="text-right space-y-1">
                <div className="font-mono-code text-sm font-semibold text-[var(--app-label-primary)]">{formatCurrency(i.totalCents, i.currency)}</div>
                <StatusBadge value={i.status} />
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Meetings ({meetings.length})</h2>
          {meetings.map((m) => (
            <Link key={m.id} href={`/meetings/${m.id}`} className="block rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 hover:border-[var(--app-border-strong)]">
              <div className="text-sm font-medium text-[var(--app-label-primary)]">{m.title}</div>
              <div className="mt-1 text-[11px] text-[var(--app-ink-subtle)] line-clamp-2">{m.summary || m.brief}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Extra edge over live Loopsii: Client Notes + Client Activity Log */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Client notes</h2>
            {notesDraft !== null && (
              <button onClick={saveNotes} className="rounded-full bg-[#dff760] px-3 py-1 text-[11px] font-semibold text-[#1b1715]">Save notes</button>
            )}
          </div>
          <textarea
            value={notesDraft ?? client.notes}
            onChange={(e) => setNotesDraft(e.target.value)}
            rows={4}
            placeholder="Account context, preferences, billing terms..."
            className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 text-xs text-[var(--app-label-primary)] outline-none focus:border-[#dff760]"
          />
        </div>

        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-2.5">
          <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Recent client activity</h2>
          {clientActivity.length === 0 ? (
            <p className="text-xs text-[var(--app-ink-subtle)]">Activity from this client&apos;s projects will appear here.</p>
          ) : (
            <div className="space-y-2 max-h-36 overflow-y-auto">
              {clientActivity.slice(0, 8).map((ev) => (
                <div key={ev.id} className="text-xs text-[var(--app-ink-muted)]">
                  <strong className="text-[var(--app-label-primary)]">{ev.actorName}</strong> {ev.verb}{" "}
                  <strong className="text-[var(--app-label-primary)]">{ev.targetTitle}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
