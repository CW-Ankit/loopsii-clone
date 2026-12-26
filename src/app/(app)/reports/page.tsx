"use client";

import React, { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { cn, escapeCsvCell, formatDuration } from "@/lib/utils";

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map(escapeCsvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function fmtHm(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.round((secs % 3600) / 60);
  return `${h}:${String(m).padStart(2, "0")}`;
}

export default function ReportsPage() {
  const { state, notify } = useWorkspace();
  const [tab, setTab] = useState<"summary" | "detailed">("summary");
  const [monthOffset, setMonthOffset] = useState(0);
  const [projectFilter, setProjectFilter] = useState("all");
  const [includeMeetings, setIncludeMeetings] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const periodDate = useMemo(() => {
    const d = new Date();
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + monthOffset, 1));
  }, [monthOffset]);

  if (!state) return null;

  const monthShort = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(periodDate);
  const lastDay = new Date(
    Date.UTC(periodDate.getUTCFullYear(), periodDate.getUTCMonth() + 1, 0)
  ).getUTCDate();

  const entries = state.timeEntries.filter(
    (te) => projectFilter === "all" || te.projectId === projectFilter
  );

  const totalSecs = entries.reduce((s, t) => s + t.durationSeconds, 0);
  const byDay = new Map<string, number>();
  for (const te of entries) {
    const day = te.startedAt.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + te.durationSeconds);
  }
  const activeDays = Math.max(1, byDay.size);
  const avgSecs = Math.round(totalSecs / activeDays);
  const dayData = Array.from(byDay.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, secs]) => ({
      day: day.slice(5),
      hours: Number((secs / 3600).toFixed(2)),
    }));
  const peakHours = dayData.reduce((m, d) => Math.max(m, d.hours), 0);

  const breakdown = [
    ...state.projects.map((p) => {
      const secs = entries
        .filter((t) => t.projectId === p.id)
        .reduce((s, t) => s + t.durationSeconds, 0);
      return { id: p.id, name: p.name, color: p.color, secs };
    }),
    {
      id: "none",
      name: "Without Project",
      color: "#888",
      secs: entries.filter((t) => !t.projectId).reduce((s, t) => s + t.durationSeconds, 0),
    },
  ].filter((r) => r.secs > 0 || (projectFilter === "all" && r.id !== "none"));

  const exportTogglCsv = () => {
    const rows: string[][] = [
      ["User", "Email", "Client", "Project", "Task", "Description", "Billable", "Start date", "Start time", "Duration"],
      ...entries.map((te) => {
        const p = state.projects.find((x) => x.id === te.projectId);
        const c = state.clients.find((x) => x.id === p?.clientId);
        return [
          state.user.name,
          state.user.email,
          c?.company ?? "",
          p?.name ?? "",
          "",
          te.description,
          te.billable ? "Yes" : "No",
          te.startedAt.slice(0, 10),
          te.startedAt.slice(11, 19),
          formatDuration(te.durationSeconds),
        ];
      }),
    ];
    downloadCsv("loopsii-report-toggl.csv", rows);
    setMenuOpen(false);
    notify("Exported CSV (Toggl format)", "success");
  };

  return (
    <div className="space-y-5 print-sheet">
      {/* Top Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5">
            {(["summary", "detailed"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "rounded-full px-3.5 py-1 text-xs font-medium capitalize transition",
                  tab === t
                    ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]"
                    : "text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5">
            <button
              onClick={() => setMonthOffset((m) => m - 1)}
              aria-label="Previous period"
              className="rounded-full p-1.5 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2.5 text-xs font-medium text-[var(--app-label-primary)]" suppressHydrationWarning>
              {monthOffset === 0 ? "This month · " : ""}
              {monthShort} 1 – {lastDay}
            </span>
            <button
              onClick={() => setMonthOffset((m) => m + 1)}
              aria-label="Next period"
              className="rounded-full p-1.5 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs text-[var(--app-ink-muted)]"
          >
            <option value="all">All projects</option>
            {state.projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs text-[var(--app-ink-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={includeMeetings}
              onChange={(e) => setIncludeMeetings(e.target.checked)}
            />
            Meetings
          </label>

          {/* Download Dropdown Menu (exact live items: PDF report / CSV (Toggl format)) */}
          <div ref={menuRef} className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              className="inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
            >
              <Download className="h-3.5 w-3.5" /> Download
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-10 z-30 w-48 rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-1.5 shadow-2xl">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    window.print();
                  }}
                  className="flex w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                >
                  PDF report
                </button>
                <button
                  onClick={exportTogglCsv}
                  className="flex w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                >
                  CSV (Toggl format)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {tab === "summary" ? (
        <>
          {/* KPI Cards */}
          <div className="grid gap-3.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5">
              <div className="text-xs text-[var(--app-ink-subtle)]">Total hours</div>
              <div className="mt-1 font-mono-code text-2xl font-semibold text-[var(--app-label-primary)]">
                {formatDuration(totalSecs)}
              </div>
              <div className="mt-1 text-[11px] text-[var(--app-ink-subtle)]" suppressHydrationWarning>
                This month · {monthShort} 1 – {lastDay}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5">
              <div className="text-xs text-[var(--app-ink-subtle)]">Average per active day</div>
              <div className="mt-1 font-mono-code text-2xl font-semibold text-[var(--app-label-primary)]">
                {formatDuration(byDay.size ? avgSecs : 0)}
              </div>
              <div className="mt-1 text-[11px] text-[var(--app-ink-subtle)]">
                {byDay.size} active {byDay.size === 1 ? "day" : "days"}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5">
              <div className="text-xs text-[var(--app-ink-subtle)]">Entries</div>
              <div className="mt-1 font-mono-code text-2xl font-semibold text-[var(--app-label-primary)]">
                {entries.length}
              </div>
              <div className="mt-1 text-[11px] text-[var(--app-ink-subtle)]">
                {byDay.size} of {lastDay} days tracked
              </div>
            </div>
          </div>

          {/* Duration by day + Distribution */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">
                  Duration by day
                </h2>
                <span className="font-mono-code text-xs text-[var(--app-ink-subtle)]">
                  Peak {peakHours.toFixed(1)} h
                </span>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dayData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(162,162,162,0.18)" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#a2a2a2" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#a2a2a2" }} />
                    <Tooltip />
                    <Bar dataKey="hours" fill="#dff760" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">
                  Distribution
                </h2>
                <span className="text-[11px] text-[var(--app-ink-subtle)]">
                  Slice by Projects
                </span>
              </div>
              <div className="space-y-3 pt-2">
                {breakdown.map((b) => {
                  const pct = totalSecs ? Math.round((b.secs / totalSecs) * 100) : 0;
                  return (
                    <div key={b.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="truncate text-[var(--app-ink-muted)]">{b.name}</span>
                        <span className="font-mono-code text-[var(--app-label-primary)]">{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--app-surface)] overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: b.color || "#dff760" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--app-border)] uppercase text-[10.5px] text-[var(--app-ink-subtle)]">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3 text-right">Duration</th>
                  <th className="px-4 py-3 text-right">Duration %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)]/60">
                {breakdown.map((b) => {
                  const pct = totalSecs ? ((b.secs / totalSecs) * 100).toFixed(1) : "0.0";
                  return (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-medium text-[var(--app-label-primary)]">{b.name}</td>
                      <td className="px-4 py-3 text-right font-mono-code">{fmtHm(b.secs)}</td>
                      <td className="px-4 py-3 text-right font-mono-code text-[var(--app-ink-subtle)]">{pct}%</td>
                    </tr>
                  );
                })}
                <tr className="border-t border-[var(--app-border-strong)] bg-[var(--app-surface-raised)]/50 font-semibold">
                  <td className="px-4 py-3">TOTAL</td>
                  <td className="px-4 py-3 text-right font-mono-code">{fmtHm(totalSecs)}</td>
                  <td className="px-4 py-3 text-right font-mono-code">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* Detailed tab */
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--app-border)] uppercase text-[10.5px] text-[var(--app-ink-subtle)]">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Duration</th>
                <th className="px-4 py-3 text-right">Billable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)]/60">
              {entries.map((t) => {
                const proj = state.projects.find((p) => p.id === t.projectId);
                return (
                  <tr key={t.id}>
                    <td className="px-4 py-2.5 font-mono-code text-[var(--app-ink-subtle)]">
                      {t.startedAt.slice(0, 10)}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-[var(--app-label-primary)]">
                      {proj?.name ?? "Without Project"}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--app-ink-muted)]">{t.description}</td>
                    <td className="px-4 py-2.5 text-right font-mono-code">
                      {fmtHm(t.durationSeconds)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {t.billable ? "Yes" : "No"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
