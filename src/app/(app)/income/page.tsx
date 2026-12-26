"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import type { DealStage } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const STAGE_DEFAULT_PROB: Record<DealStage, number> = {
  lead: 10,
  discovery: 25,
  proposal: 50,
  negotiation: 75,
  won: 100,
  lost: 0,
};

export default function IncomePage() {
  const { state, refresh, notify } = useWorkspace();
  const [monthOffset, setMonthOffset] = useState(0);
  const [goalInput, setGoalInput] = useState<string>("");
  const [dealModal, setDealModal] = useState(false);

  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [clientId, setClientId] = useState("");
  const [stage, setStage] = useState<DealStage>("lead");
  const [winChance, setWinChance] = useState("");
  const [expectedClose, setExpectedClose] = useState("");
  const [notes, setNotes] = useState("");

  const activeDate = useMemo(() => {
    const d = new Date();
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + monthOffset, 1));
  }, [monthOffset]);

  if (!state) return null;

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(activeDate);

  const paid = state.invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.totalCents, 0);
  const awaiting = state.invoices
    .filter((i) => i.status === "sent" || i.status === "overdue")
    .reduce((s, i) => s + i.totalCents, 0);
  const unbilledSecs = state.timeEntries
    .filter((t) => t.billable && !t.invoicedId)
    .reduce((s, t) => s + t.durationSeconds, 0);
  const unbilledHours = unbilledSecs / 3600;
  const unbilledCents = Math.round(
    state.timeEntries
      .filter((t) => t.billable && !t.invoicedId)
      .reduce((s, t) => s + (t.durationSeconds / 3600) * t.hourlyRateCents, 0)
  );

  const openDeals = (state.deals ?? []).filter(
    (d) => d.stage !== "won" && d.stage !== "lost"
  );
  const pipelineMax = openDeals.reduce((s, d) => s + d.valueCents, 0);
  const pipelineWeighted = Math.round(
    openDeals.reduce((s, d) => s + d.valueCents * (d.probability / 100), 0)
  );

  const goal = state.workspace.monthlyIncomeGoalCents;
  const pct = Math.min(100, Math.round((paid / Math.max(1, goal)) * 100));

  const saveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(goalInput || goal / 100);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { monthlyIncomeGoalCents: Math.round(num * 100) } }),
    });
    setGoalInput("");
    await refresh();
    notify(`Goal updated for ${monthLabel}`, "success");
  };

  const createDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const client = state.clients.find((c) => c.id === clientId);
    const prob = winChance ? Number(winChance) : STAGE_DEFAULT_PROB[stage];
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        clientId: clientId || null,
        company: client?.company ?? "Prospect",
        valueCents: Math.round(Number(value || 0) * 100),
        probability: prob,
        stage,
        expectedClose,
        notes,
      }),
    });
    if (res.ok) {
      setTitle("");
      setValue("");
      setWinChance("");
      setExpectedClose("");
      setNotes("");
      setDealModal(false);
      await refresh();
      notify("Deal added to Open pipeline", "success");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header matching live tech.loopsii.com/income */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--app-label-primary)]">
            Income
          </h1>
          <p className="text-xs text-[var(--app-ink-subtle)]" suppressHydrationWarning>
            {monthLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5">
            <button
              onClick={() => setMonthOffset((m) => m - 1)}
              aria-label="Previous month"
              className="rounded-full p-1.5 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setMonthOffset((m) => m + 1)}
              aria-label="Next month"
              className="rounded-full p-1.5 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            onClick={() => setDealModal(true)}
            className="inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
          >
            <Plus className="h-3.5 w-3.5" /> Add deal
          </button>
        </div>
      </div>

      {/* Goal & Forecast Card matching verbatim copy */}
      <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-6 space-y-4">
        <form onSubmit={saveGoal} className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-[var(--app-ink-muted)]" suppressHydrationWarning>
            Set a goal for {monthLabel}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder={String(goal / 100)}
              className="w-28 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-xs font-mono-code text-[var(--app-label-primary)] outline-none focus:border-[#dff760]"
            />
            <button
              type="submit"
              className="rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-3.5 py-1.5 text-xs font-semibold hover:bg-[var(--app-surface-hover)]"
            >
              Save
            </button>
          </div>
        </form>

        <div className="font-mono-code text-4xl font-semibold text-[var(--app-label-primary)]">
          {formatCurrency(paid)}
        </div>

        <div className="h-2.5 rounded-full bg-[var(--app-surface)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#dff760] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="text-xs text-[var(--app-ink-subtle)] leading-relaxed">
          Paid <strong className="text-[var(--app-label-primary)]">{formatCurrency(paid)}</strong> · Awaiting{" "}
          <strong className="text-[var(--app-label-primary)]">{formatCurrency(awaiting)}</strong> · Unbilled time{" "}
          <strong className="text-[var(--app-label-primary)]">{formatCurrency(unbilledCents)}</strong> ({unbilledHours.toFixed(1)}h) · Pipeline{" "}
          <strong className="text-[var(--app-label-primary)]">$0.00–{formatCurrency(pipelineMax)}</strong> · weighted{" "}
          <strong className="text-[var(--app-label-primary)]">{formatCurrency(pipelineWeighted)}</strong> — a planning average; each deal pays in full or not at all.{" "}
          <Link
            href="/settings/personalization#hourly-rate"
            className="underline font-medium text-[var(--app-accent-text)]"
          >
            Set your default hourly rate
          </Link>
        </p>
      </div>

      {/* Open pipeline section (consolidated from /pipeline) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-[var(--app-label-primary)]">
            Open pipeline
          </h2>
          <button
            onClick={() => setDealModal(true)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1 text-xs font-medium hover:bg-[var(--app-surface-hover)]"
          >
            <Plus className="h-3.5 w-3.5" /> Add deal
          </button>
        </div>

        {(state.deals ?? []).length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-12 px-4 text-center space-y-2">
            <div className="text-sm font-medium text-[var(--app-label-primary)]">
              No deals yet
            </div>
            <p className="text-xs text-[var(--app-ink-subtle)]">
              Track potential projects to see your income forecast.
            </p>
            <button
              onClick={() => setDealModal(true)}
              className="mt-2 inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715]"
            >
              <Plus className="h-3.5 w-3.5" /> Add deal
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {(state.deals ?? []).map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[var(--app-label-primary)]">{d.title}</div>
                  <div className="text-[11px] text-[var(--app-ink-subtle)]">
                    {d.company} {d.expectedClose ? `· close ${d.expectedClose}` : ""}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <select
                    value={d.stage}
                    onChange={async (e) => {
                      const nextStage = e.target.value as DealStage;
                      await fetch(`/api/deals/${d.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ stage: nextStage, probability: STAGE_DEFAULT_PROB[nextStage] }),
                      });
                      await refresh();
                      notify(`Deal moved to ${nextStage}`, "success");
                    }}
                    className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-0.5 text-[11px] capitalize"
                  >
                    <option value="lead">Lead</option>
                    <option value="discovery">Discovery</option>
                    <option value="proposal">Proposal</option>
                    <option value="negotiation">Negotiation</option>
                    <option value="won">Won</option>
                    <option value="lost">Lost</option>
                  </select>
                  {d.stage === "won" && !d.convertedProjectId && (
                    <button
                      onClick={async () => {
                        const res = await fetch("/api/projects", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            name: d.title,
                            clientId: d.clientId,
                            description: d.notes || `Converted from won deal (${d.company})`,
                            budgetCents: d.valueCents,
                            status: "active",
                          }),
                        });
                        if (res.ok) {
                          const proj = await res.json();
                          await fetch(`/api/deals/${d.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ convertedProjectId: proj.id }),
                          });
                          await refresh();
                          notify(`Converted "${d.title}" to a Project`, "success");
                        }
                      }}
                      className="rounded-full bg-[#dff760] px-3 py-1 text-[11px] font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
                    >
                      Convert to project
                    </button>
                  )}
                  {d.convertedProjectId && (
                    <span className="rounded-full border border-[#51bd4f]/40 bg-[#51bd4f]/15 px-2.5 py-0.5 text-[10.5px] font-medium text-[#51bd4f]">
                      Converted
                    </span>
                  )}
                  <span className="font-mono-code text-[var(--app-ink-subtle)]">
                    {d.probability}%
                  </span>
                  <span className="font-mono-code font-semibold text-[var(--app-label-primary)]">
                    {formatCurrency(d.valueCents)}
                  </span>
                  <button
                    onClick={async () => {
                      await fetch(`/api/deals/${d.id}`, { method: "DELETE" });
                      await refresh();
                    }}
                    className="text-[var(--app-ink-subtle)] hover:text-[#f03a23]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* New deal modal matching live Loopsii verbatim */}
      {dealModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setDealModal(false)}
        >
          <form
            onSubmit={createDeal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--app-label-primary)]">
                New deal
              </h2>
              <button type="button" onClick={() => setDealModal(false)} className="rounded-lg p-1 hover:bg-[var(--app-surface-hover)]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-[var(--app-ink-muted)]">Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Deal title" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-sm outline-none focus:border-[#dff760]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-medium text-[var(--app-ink-muted)]">Value</label>
                  <input type="number" step="0.01" value={value} onChange={(e) => setValue(e.target.value)} placeholder="0.00" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 font-mono-code" />
                </div>
                <div>
                  <label className="font-medium text-[var(--app-ink-muted)]">Client</label>
                  <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2">
                    <option value="">No client</option>
                    {state.clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-medium text-[var(--app-ink-muted)]">Stage</label>
                  <select value={stage} onChange={(e) => setStage(e.target.value as DealStage)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2">
                    <option value="lead">Lead</option>
                    <option value="discovery">Discovery</option>
                    <option value="proposal">Proposal</option>
                    <option value="negotiation">Negotiation</option>
                    <option value="won">Won</option>
                    <option value="lost">Lost</option>
                  </select>
                </div>
                <div>
                  <label className="font-medium text-[var(--app-ink-muted)]">Win chance %</label>
                  <input type="number" min={0} max={100} value={winChance} onChange={(e) => setWinChance(e.target.value)} placeholder={`${STAGE_DEFAULT_PROB[stage]}% default`} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 font-mono-code" />
                </div>
              </div>
              <p className="text-[11px] text-[var(--app-ink-subtle)]">
                Leave empty to use the stage default.
              </p>
              <div>
                <label className="font-medium text-[var(--app-ink-muted)]">Expected close</label>
                <input type="date" value={expectedClose} onChange={(e) => setExpectedClose(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2" />
              </div>
              <div>
                <label className="font-medium text-[var(--app-ink-muted)]">Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Context, next steps…" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-2.5" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDealModal(false)} className="rounded-full border border-[var(--app-border-strong)] px-4 py-2 text-xs font-medium">
                Cancel
              </button>
              <button type="submit" className="rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715]">
                Create deal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
