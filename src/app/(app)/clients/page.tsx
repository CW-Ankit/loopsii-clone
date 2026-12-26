"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Plus, Search } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, initials } from "@/lib/utils";

export default function ClientsPage() {
  const { state, setQuickCreateModal } = useWorkspace();
  const [search, setSearch] = useState("");

  if (!state) return null;

  const filtered = state.clients.filter((c) =>
    `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--app-ink-subtle)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients"
            className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] pl-9 pr-3 py-1.5 text-xs text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none focus:border-[#dff760]"
          />
        </div>
        <button
          onClick={() => setQuickCreateModal("client")}
          className="inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
        >
          <Plus className="h-3.5 w-3.5" /> Create
        </button>
      </div>

      {state.clients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-16 px-4 text-center space-y-2">
          <div className="text-sm font-semibold text-[var(--app-label-primary)]">
            No clients yet
          </div>
          <p className="text-xs text-[var(--app-ink-subtle)]">
            Create a client to organize everything you&apos;re working on with them.
          </p>
          <button
            onClick={() => setQuickCreateModal("client")}
            className="mt-2 inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715]"
          >
            <Plus className="h-3.5 w-3.5" /> Create
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((client) => {
            const projCount = state.projects.filter((p) => p.clientId === client.id).length;
            const totalBilled = state.invoices
              .filter((i) => i.clientId === client.id)
              .reduce((s, i) => s + i.totalCents, 0);
            return (
              <Link
                key={client.id}
                href={`/clients/${client.id}`}
                className="group rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 hover:border-[var(--app-border-strong)] transition space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold text-[#1b1715]"
                      style={{ background: client.color || "#dff760" }}
                    >
                      {initials(client.company || client.name)}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[var(--app-label-primary)] group-hover:underline">
                        {client.company}
                      </div>
                      <div className="text-xs text-[var(--app-ink-subtle)]">{client.name}</div>
                    </div>
                  </div>
                  <StatusBadge value={client.status} />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[var(--app-ink-subtle)]">
                  <Mail className="h-3.5 w-3.5" />
                  <span className="truncate">{client.email || "No email"}</span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--app-border)] text-xs">
                  <span className="text-[var(--app-ink-subtle)]">{projCount} project(s)</span>
                  <span className="font-mono-code font-semibold text-[var(--app-label-primary)]">
                    {formatCurrency(totalBilled)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
