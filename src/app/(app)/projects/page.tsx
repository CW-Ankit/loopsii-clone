"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

const FOLDERS = [
  "/folders/folder-196.svg",
  "/folders/folder-204.svg",
  "/folders/folder-205.svg",
  "/folders/folder-206.svg",
  "/folders/folder-207.svg",
  "/folders/folder-208.svg",
  "/folders/folder-209.svg",
];

export default function ProjectsPage() {
  const { state, refresh, notify } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState("");
  const [billingType, setBillingType] = useState("hourly");
  const [budget, setBudget] = useState("5000");

  if (!state) return null;

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        clientId: clientId || state.clients[0]?.id || null,
        billingType,
        budgetCents: Math.round(Number(budget || 0) * 100),
      }),
    });
    if (res.ok) {
      setName("");
      setOpen(false);
      await refresh();
      notify("Project created", "success");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Projects</h1>
          <p className="text-sm text-[#66665f]">
            Tasks, Gantt timeline, documents, deliverables, and client portal in one place.
          </p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
        >
          <Plus className="h-4 w-4" /> New Project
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
            placeholder="Project name"
            className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
          />
          <select
            value={clientId || state.clients[0]?.id || ""}
            onChange={(e) => setClientId(e.target.value)}
            className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
          >
            {state.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company}
              </option>
            ))}
          </select>
          <select
            value={billingType}
            onChange={(e) => setBillingType(e.target.value)}
            className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
          >
            <option value="hourly">Hourly</option>
            <option value="fixed">Fixed fee</option>
            <option value="retainer">Retainer</option>
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Budget USD"
              className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white"
            >
              Create
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {state.projects.map((p, idx) => {
          const client = state.clients.find((c) => c.id === p.clientId);
          const tasks = state.tasks.filter((t) => t.projectId === p.id);
          const done = tasks.filter((t) => t.status === "done").length;
          const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
          const hrs =
            state.timeEntries
              .filter((e) => e.projectId === p.id)
              .reduce((s, e) => s + e.durationSeconds, 0) / 3600;
          return (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group rounded-2xl border border-[#e7e7e2] bg-white p-5 hover:border-black transition flex flex-col gap-4"
            >
              <div className="flex items-start justify-between">
                <img src={FOLDERS[idx % FOLDERS.length]} alt="" className="h-9 w-9" />
                <StatusBadge value={p.status} />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold group-hover:underline">
                  {p.name}
                </h2>
                <p className="text-xs text-[#66665f]">{client?.company ?? "Internal"}</p>
                <p className="mt-2 text-xs text-[#555] line-clamp-2">{p.description}</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-[#666]">
                  <span>
                    {done}/{tasks.length} tasks done
                  </span>
                  <span className="font-mono-code">{pct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#f0f0eb] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: p.color }}
                  />
                </div>
              </div>
              <div className="mt-auto pt-3 border-t border-[#f0f0eb] flex items-center justify-between text-[11px] font-mono-code text-[#666]">
                <span>{hrs.toFixed(1)}h tracked</span>
                <span>{formatCurrency(p.budgetCents)}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
