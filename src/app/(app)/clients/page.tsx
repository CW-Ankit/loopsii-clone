"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Plus, Search } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, initials } from "@/lib/utils";

export default function ClientsPage() {
  const { state, refresh, notify } = useWorkspace();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("active");

  if (!state) return null;

  const filtered = state.clients.filter((c) =>
    `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, company, email, status }),
    });
    if (res.ok) {
      setName("");
      setCompany("");
      setEmail("");
      setOpen(false);
      await refresh();
      notify("Client added", "success");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Clients</h1>
          <p className="text-sm text-[#66665f]">
            Keep every contact, project, meeting brief, and invoice connected.
          </p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
        >
          <Plus className="h-4 w-4" /> Add Client
        </button>
      </div>

      {open && (
        <form
          onSubmit={create}
          className="rounded-2xl border border-[#e7e7e2] bg-white p-5 grid gap-3 sm:grid-cols-4"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contact name"
            className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
          />
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
            className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
          />
          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-2.5 py-2 text-sm"
            >
              <option value="active">Active</option>
              <option value="lead">Lead</option>
              <option value="paused">Paused</option>
            </select>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-black px-3 py-2 text-xs font-semibold text-white"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#888]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients..."
          className="w-full rounded-xl border border-[#e7e7e2] bg-white pl-9 pr-3 py-2 text-sm outline-none focus:border-black"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((client) => {
          const projCount = state.projects.filter((p) => p.clientId === client.id).length;
          const totalBilled = state.invoices
            .filter((i) => i.clientId === client.id)
            .reduce((s, i) => s + i.totalCents, 0);
          return (
            <Link
              key={client.id}
              href={`/clients/${client.id}`}
              className="group rounded-2xl border border-[#e7e7e2] bg-white p-5 hover:border-black transition space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold text-black"
                    style={{ background: client.color }}
                  >
                    {initials(client.company || client.name)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-black group-hover:underline">
                      {client.company}
                    </div>
                    <div className="text-xs text-[#66665f]">{client.name}</div>
                  </div>
                </div>
                <StatusBadge value={client.status} />
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[#66665f]">
                <Mail className="h-3.5 w-3.5" />
                <span className="truncate">{client.email || "No email"}</span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#f0f0eb] text-xs">
                <span className="text-[#66665f]">{projCount} project(s)</span>
                <span className="font-mono-code font-semibold text-black">
                  {formatCurrency(totalBilled)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
