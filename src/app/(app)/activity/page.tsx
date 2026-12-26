"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  List,
  Plus,
  Table2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { cn, formatDuration } from "@/lib/utils";

type ActivityView = "calendar" | "list" | "timesheet";

function getMonday(date: Date): Date {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay();
  const diff = (day + 6) % 7;
  d.setUTCDate(d.getUTCDate() - diff);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function fmtShort(d: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
}

function fmtDayHead(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(d);
}

function fmtHm(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.round((secs % 3600) / 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export default function ActivityPage() {
  const { state, refresh, notify } = useWorkspace();
  const [view, setView] = useState<ActivityView>("list");
  const [weekOffset, setWeekOffset] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterProject, setFilterProject] = useState("");
  const [budgetFilter, setBudgetFilter] = useState("All work");
  const [recordedOnly, setRecordedOnly] = useState(false);
  const [scheduledMeetings, setScheduledMeetings] = useState(true);
  const [groupByBudget, setGroupByBudget] = useState(false);

  const [newDesc, setNewDesc] = useState("");
  const [newProjectId, setNewProjectId] = useState("");
  const [newMinutes, setNewMinutes] = useState("60");

  const weekStart = useMemo(() => {
    const base = getMonday(new Date());
    return addDays(base, weekOffset * 7);
  }, [weekOffset]);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i).toISOString().slice(0, 10)),
    [weekStart]
  );

  if (!state) return null;

  const weekEnd = addDays(weekStart, 6);
  const filteredEntries = state.timeEntries.filter((te) => {
    if (filterProject && te.projectId !== filterProject) return false;
    if (budgetFilter === "Billable" && !te.billable) return false;
    if (budgetFilter === "Non-billable" && te.billable) return false;
    return true;
  });

  const weekEntries = filteredEntries.filter((te) => weekDays.includes(te.startedAt.slice(0, 10)));
  const weekTotalSecs = weekEntries.reduce((s, t) => s + t.durationSeconds, 0);
  const displayedEntries = weekEntries;

  // Day-grouped map
  const grouped = new Map<string, typeof displayedEntries>();
  for (const te of displayedEntries) {
    const day = te.startedAt.slice(0, 10);
    grouped.set(day, [...(grouped.get(day) ?? []), te]);
  }
  const sortedDays = Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a));

  const logEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/time", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: newDesc || "Focused session",
        projectId: newProjectId || state.projects[0]?.id,
        minutes: Number(newMinutes || 60),
        billable: true,
      }),
    });
    if (res.ok) {
      setNewDesc("");
      await refresh();
      notify("Time entry saved", "success");
    }
  };

  // Timesheet rows by project
  const timesheetRows = [
    ...state.projects.map((p) => ({ id: p.id, label: p.name })),
    { id: "", label: "Without Project" },
  ].filter((r) => !filterProject || r.id === filterProject);

  return (
    <div className="space-y-5">
      {/* Top Controls matching live Loopsii */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              aria-label="Previous week"
              className="rounded-full p-1.5 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setWeekOffset(0)}
              className="px-3 text-xs font-medium text-[var(--app-label-primary)] whitespace-nowrap"
              suppressHydrationWarning
            >
              {weekOffset === 0 ? "This week" : "Week"} ・ {fmtShort(weekStart)} – {weekEnd.getUTCDate()}
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              aria-label="Next week"
              className="rounded-full p-1.5 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 py-1.5 text-[11px]">
            <span className="uppercase tracking-wider text-[var(--app-ink-subtle)]">
              Week total
            </span>
            <span className="font-mono-code font-semibold text-[var(--app-label-primary)]">
              {formatDuration(weekTotalSecs)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilterOpen(true)}
            className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 text-xs font-medium text-[var(--app-ink-muted)] hover:text-[var(--app-label-primary)]"
          >
            <Filter className="h-3.5 w-3.5" /> Filter
          </button>

          <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5">
            {(
              [
                { key: "calendar", label: "Calendar", icon: CalendarIcon },
                { key: "list", label: "List view", icon: List },
                { key: "timesheet", label: "Timesheet", icon: Table2 },
              ] as const
            ).map((v) => (
              <button
                key={v.key}
                onClick={() => setView(v.key)}
                title={v.label}
                aria-label={v.label}
                className={cn(
                  "inline-flex h-[26px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition",
                  view === v.key
                    ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]"
                    : "text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
                )}
              >
                <v.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{v.label}</span>
              </button>
            ))}
          </div>

          <Link
            href={`/reports?from=${weekDays[0]}&to=${weekDays[6]}`}
            className="inline-flex h-[32px] items-center rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 text-xs font-medium text-[var(--app-ink-muted)] hover:text-[var(--app-label-primary)]"
          >
            Reports
          </Link>

          <Link
            href="/settings/import"
            className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 text-xs font-medium text-[var(--app-ink-muted)] hover:text-[var(--app-label-primary)]"
          >
            <Upload className="h-3.5 w-3.5" /> Import
          </Link>
        </div>
      </div>

      {/* Quick manual time entry bar */}
      <form
        onSubmit={logEntry}
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-2.5"
      >
        <input
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Add a description..."
          className="flex-1 min-w-[200px] rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-xs text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none focus:border-[#dff760]"
        />
        <select
          value={newProjectId}
          onChange={(e) => setNewProjectId(e.target.value)}
          className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1.5 text-xs text-[var(--app-ink-muted)]"
        >
          <option value="">Select project</option>
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          value={newMinutes}
          onChange={(e) => setNewMinutes(e.target.value)}
          className="w-20 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1.5 text-xs font-mono-code text-[var(--app-label-primary)]"
        />
        <span className="text-[11px] text-[var(--app-ink-subtle)]">min</span>
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
        >
          <Plus className="h-3.5 w-3.5" /> Log
        </button>
      </form>

      {/* View 1: List view (Day-grouped) */}
      {view === "list" && (
        <div className="space-y-4">
          {sortedDays.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-12 text-center text-xs text-[var(--app-ink-subtle)]">
              No tracked entries yet. Start a timer or log time above.
            </div>
          ) : (
            sortedDays.map((day) => {
              const items = grouped.get(day) ?? [];
              const daySecs = items.reduce((s, x) => s + x.durationSeconds, 0);
              return (
                <div
                  key={day}
                  className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-[var(--app-border)] px-4 py-2.5 text-xs">
                    <span className="font-semibold text-[var(--app-label-primary)]" suppressHydrationWarning>
                      {fmtDayHead(day)}
                    </span>
                    <span className="font-mono-code font-semibold text-[var(--app-ink-muted)]">
                      {fmtHm(daySecs)}
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--app-border)]/60">
                    {items.map((te) => {
                      const proj = state.projects.find((p) => p.id === te.projectId);
                      return (
                        <div
                          key={te.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs hover:bg-[var(--app-surface-raised)]/60 transition"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="rounded-full border border-dashed border-[var(--app-border-strong)] px-2.5 py-0.5 text-[11px] text-[var(--app-ink-muted)] whitespace-nowrap">
                              {proj?.name ?? "Select project"}
                            </span>
                            <span className="truncate font-medium text-[var(--app-label-primary)]">
                              {te.description || "Add a description"}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 shrink-0">
                            <span className="text-[11px] text-[var(--app-ink-subtle)] font-mono-code hidden sm:inline">
                              {te.startedAt.slice(11, 16)} – {te.endedAt?.slice(11, 16) ?? "now"}
                            </span>
                            <span className="font-mono-code font-semibold text-[var(--app-label-primary)]">
                              {fmtHm(te.durationSeconds)}
                            </span>
                            <button
                              onClick={async () => {
                                await fetch(`/api/time?id=${te.id}`, { method: "DELETE" });
                                await refresh();
                              }}
                              title="Entry actions"
                              className="text-[var(--app-ink-subtle)] hover:text-[#f03a23]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* View 2: Timesheet grid (MON–SUN · Total) */}
      {view === "timesheet" && (
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-[var(--app-border)] text-[10.5px] uppercase tracking-wider text-[var(--app-ink-subtle)]">
              <tr>
                <th className="px-4 py-3">Project</th>
                {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d, i) => (
                  <th key={d} className="px-3 py-3 text-center">
                    {d} <span className="font-mono-code opacity-60">{weekDays[i].slice(8)}</span>
                  </th>
                ))}
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)]/60">
              {timesheetRows.map((row) => {
                const dayTotals = weekDays.map((day) =>
                  filteredEntries
                    .filter(
                      (te) =>
                        (row.id ? te.projectId === row.id : !te.projectId) &&
                        te.startedAt.slice(0, 10) === day
                    )
                    .reduce((s, te) => s + te.durationSeconds, 0)
                );
                const rowSum = dayTotals.reduce((a, b) => a + b, 0);
                return (
                  <tr key={row.id || "none"} className="hover:bg-[var(--app-surface-raised)]/40">
                    <td className="px-4 py-3 font-medium text-[var(--app-label-primary)]">
                      {row.label}
                    </td>
                    {dayTotals.map((secs, idx) => (
                      <td key={idx} className="px-3 py-3 text-center font-mono-code text-[var(--app-ink-muted)]">
                        {secs > 0 ? fmtHm(secs) : "—"}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right font-mono-code font-semibold text-[var(--app-label-primary)]">
                      {fmtHm(rowSum)}
                    </td>
                  </tr>
                );
              })}
              <tr className="border-t border-[var(--app-border-strong)] bg-[var(--app-surface-raised)]/60 font-semibold">
                <td className="px-4 py-3 text-[var(--app-ink-subtle)]">Total</td>
                {weekDays.map((day) => {
                  const sum = filteredEntries
                    .filter((te) => te.startedAt.slice(0, 10) === day)
                    .reduce((s, te) => s + te.durationSeconds, 0);
                  return (
                    <td key={day} className="px-3 py-3 text-center font-mono-code">
                      {sum > 0 ? fmtHm(sum) : "0h"}
                    </td>
                  );
                })}
                <td className="px-4 py-3 text-right font-mono-code text-[var(--app-accent-text)]">
                  {fmtHm(weekEntries.reduce((s, te) => s + te.durationSeconds, 0))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* View 3: Calendar (7-day column view) */}
      {view === "calendar" && (
        <div className="grid grid-cols-7 gap-2 min-w-[780px] overflow-x-auto">
          {weekDays.map((day) => {
            const items = filteredEntries.filter((te) => te.startedAt.slice(0, 10) === day);
            const mtgs = scheduledMeetings
              ? state.meetings.filter((m) => m.scheduledAt.slice(0, 10) === day)
              : [];
            return (
              <div
                key={day}
                className="min-h-[280px] rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between text-[11px] font-medium text-[var(--app-ink-subtle)] border-b border-[var(--app-border)] pb-1.5" suppressHydrationWarning>
                  <span>{fmtDayHead(day)}</span>
                  <Clock className="h-3 w-3 opacity-60" />
                </div>
                {mtgs.map((m) => (
                  <Link
                    key={m.id}
                    href={`/meetings/${m.id}`}
                    className="block rounded-lg border border-[#9ec3d5]/40 bg-[#9ec3d5]/15 p-2 text-[10.5px] font-medium text-[var(--app-label-primary)]"
                  >
                    {m.title}
                  </Link>
                ))}
                {items.map((te) => (
                  <div
                    key={te.id}
                    className="rounded-lg border border-[#dff760]/40 bg-[#dff760]/15 p-2 text-[10.5px]"
                  >
                    <div className="font-semibold text-[var(--app-label-primary)] truncate">
                      {te.description}
                    </div>
                    <div className="font-mono-code text-[var(--app-ink-subtle)]">
                      {fmtHm(te.durationSeconds)}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Filter Modal matching live Loopsii */}
      {filterOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setFilterOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Filter</h2>
              <button onClick={() => setFilterOpen(false)} className="rounded-lg p-1 hover:bg-[var(--app-surface-hover)]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[var(--app-ink-muted)] font-medium">Projects</label>
                <select
                  value={filterProject}
                  onChange={(e) => setFilterProject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2"
                >
                  <option value="">All projects</option>
                  {state.projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[var(--app-ink-muted)] font-medium">Budget</label>
                <select
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2"
                >
                  <option>All work</option>
                  <option>Billable</option>
                  <option>Non-billable</option>
                </select>
              </div>
              <label className="flex items-center justify-between">
                <span className="text-[var(--app-ink-muted)]">Recorded meetings only</span>
                <input type="checkbox" checked={recordedOnly} onChange={(e) => setRecordedOnly(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-[var(--app-ink-muted)]">Scheduled meetings</span>
                <input type="checkbox" checked={scheduledMeetings} onChange={(e) => setScheduledMeetings(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-[var(--app-ink-muted)]">Group the list by budget</span>
                <input type="checkbox" checked={groupByBudget} onChange={(e) => setGroupByBudget(e.target.checked)} />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setFilterProject("");
                  setBudgetFilter("All work");
                  setFilterOpen(false);
                }}
                className="rounded-full border border-[var(--app-border-strong)] px-4 py-1.5 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => setFilterOpen(false)}
                className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
