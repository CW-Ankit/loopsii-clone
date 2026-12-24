"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Globe, Mail, Phone, Send } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  if (!state) return null;

  const client = state.clients.find((c) => c.id === id);
  if (!client) {
    return (
      <div className="space-y-3">
        <Link href="/clients" className="text-sm underline">
          ← Back to clients
        </Link>
        <p className="text-sm text-[#666]">Client not found.</p>
      </div>
    );
  }

  const projects = state.projects.filter((p) => p.clientId === client.id);
  const invoices = state.invoices.filter((i) => i.clientId === client.id);
  const meetings = state.meetings.filter((m) => m.clientId === client.id);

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

  return (
    <div className="space-y-6">
      <Link
        href="/clients"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66665f] hover:text-black"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Clients
      </Link>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span
              className="h-3.5 w-3.5 rounded-full"
              style={{ background: client.color }}
            />
            <h1 className="text-2xl font-semibold tracking-[-0.03em]">
              {client.company}
            </h1>
            <StatusBadge value={client.status} />
          </div>
          <p className="text-sm text-[#555]">{client.name}</p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#66665f]">
            {client.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> {client.email}
              </span>
            )}
            {client.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" /> {client.phone}
              </span>
            )}
            {client.website && (
              <a
                href={client.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline"
              >
                <Globe className="h-3.5 w-3.5" /> {client.website}
              </a>
            )}
          </div>
          {client.notes && (
            <p className="pt-2 text-xs text-[#555] max-w-2xl">{client.notes}</p>
          )}
        </div>
        <button
          onClick={sendPortalLink}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
        >
          <Send className="h-3.5 w-3.5" /> Send Portal Invite
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold">Projects ({projects.length})</h2>
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="block rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 hover:border-black"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{p.name}</span>
                <StatusBadge value={p.status} />
              </div>
              <div className="mt-1 text-[11px] text-[#666]">Due {p.dueDate}</div>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold">Invoices ({invoices.length})</h2>
          {invoices.map((i) => (
            <Link
              key={i.id}
              href={`/invoices/${i.id}`}
              className="flex items-center justify-between rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 hover:border-black"
            >
              <div>
                <div className="text-sm font-medium font-mono-code">{i.number}</div>
                <div className="text-[11px] text-[#666]">Due {i.dueDate}</div>
              </div>
              <div className="text-right space-y-1">
                <div className="font-mono-code text-sm font-semibold">
                  {formatCurrency(i.totalCents, i.currency)}
                </div>
                <StatusBadge value={i.status} />
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold">Meetings ({meetings.length})</h2>
          {meetings.map((m) => (
            <Link
              key={m.id}
              href={`/meetings/${m.id}`}
              className="block rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 hover:border-black"
            >
              <div className="text-sm font-medium">{m.title}</div>
              <div className="mt-1 text-[11px] text-[#666] line-clamp-2">
                {m.summary || m.brief}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
