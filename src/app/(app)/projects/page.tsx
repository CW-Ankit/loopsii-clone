"use client";

import React from "react";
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
  const { state, setQuickCreateModal } = useWorkspace();
  if (!state) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--app-label-primary)]">
            Projects
          </h1>
        </div>
        <button
          onClick={() => setQuickCreateModal("project")}
          className="inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
        >
          <Plus className="h-3.5 w-3.5" /> Create
        </button>
      </div>

      {state.projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-16 px-4 text-center space-y-2">
          <div className="text-sm font-semibold text-[var(--app-label-primary)]">
            No projects yet
          </div>
          <p className="text-xs text-[var(--app-ink-subtle)]">
            Create a project to organize everything you&apos;re working on.
          </p>
          <button
            onClick={() => setQuickCreateModal("project")}
            className="mt-2 inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715]"
          >
            <Plus className="h-3.5 w-3.5" /> Create
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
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
                className="group rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 hover:border-[var(--app-border-strong)] transition flex flex-col gap-4"
              >
                <div className="flex items-start justify-between">
                  <img src={FOLDERS[idx % FOLDERS.length]} alt="" className="h-9 w-9" />
                  <StatusBadge value={p.status} />
                </div>
                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--app-label-primary)] group-hover:underline">
                    {p.name}
                  </h2>
                  <p className="text-xs text-[var(--app-ink-subtle)]">{client?.company ?? "No client"}</p>
                  <p className="mt-2 text-xs text-[var(--app-ink-muted)] line-clamp-2">{p.description}</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-[var(--app-ink-subtle)]">
                    <span>{done}/{tasks.length} tasks done</span>
                    <span className="font-mono-code">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--app-surface)] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: p.color || "#dff760" }} />
                  </div>
                </div>
                <div className="mt-auto pt-3 border-t border-[var(--app-border)] flex items-center justify-between text-[11px] font-mono-code text-[var(--app-ink-subtle)]">
                  <span>{hrs.toFixed(1)}h tracked</span>
                  <span className="text-[var(--app-label-primary)]">{formatCurrency(p.budgetCents)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
