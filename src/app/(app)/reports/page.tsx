"use client";

import React from "react";
import { Download, Printer } from "lucide-react";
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
import { formatCurrency, formatHours } from "@/lib/utils";

function downloadCsv(filename: string, rows: string[][]) {
  const esc = (v: string) => `"${String(v).replaceAll('"', '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { state, notify } = useWorkspace();
  if (!state) return null;

  const data = state.projects.map((p) => {
    const secs = state.timeEntries
      .filter((t) => t.projectId === p.id)
      .reduce((s, t) => s + t.durationSeconds, 0);
    const value = Math.round((secs / 3600) * p.hourlyRateCents);
    return {
      name: p.name.split(" ")[0],
      fullName: p.name,
      hours: Number((secs / 3600).toFixed(2)),
      valueCents: value,
    };
  });

  const totalMins = Math.round(
    state.timeEntries.reduce((s, t) => s + t.durationSeconds, 0) / 60
  );
  const unbilledCents = Math.round(
    state.timeEntries
      .filter((t) => t.billable && !t.invoicedId)
      .reduce((s, t) => s + (t.durationSeconds / 3600) * t.hourlyRateCents, 0)
  );

  const exportSummaryCsv = () => {
    const rows: string[][] = [
      ["Project", "Hours", "Estimated Value (USD)"],
      ...data.map((d) => [d.fullName, String(d.hours), (d.valueCents / 100).toFixed(2)]),
    ];
    downloadCsv("loopsii-time-summary.csv", rows);
    notify("Exported summary CSV", "success");
  };

  const exportDetailedCsv = () => {
    const rows: string[][] = [
      ["Date", "Project", "Description", "Minutes", "Billable", "Invoiced"],
      ...state.timeEntries.map((t) => {
        const proj = state.projects.find((p) => p.id === t.projectId);
        return [
          t.startedAt.slice(0, 10),
          proj?.name ?? "",
          t.description,
          String(Math.round(t.durationSeconds / 60)),
          t.billable ? "Yes" : "No",
          t.invoicedId ? "Yes" : "No",
        ];
      }),
    ];
    downloadCsv("loopsii-time-detailed.csv", rows);
    notify("Exported detailed time CSV", "success");
  };

  return (
    <div className="space-y-6 print-sheet">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Time Reports</h1>
          <p className="text-sm text-[#66665f]">
            Billable utilization across active clients and projects.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            onClick={exportSummaryCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3 py-2 text-xs font-medium hover:border-black"
          >
            <Download className="h-3.5 w-3.5" /> Summary CSV
          </button>
          <button
            onClick={exportDetailedCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3 py-2 text-xs font-medium hover:border-black"
          >
            <Download className="h-3.5 w-3.5" /> Detailed CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-3.5 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5">
          <div className="text-xs text-[#666]">Total Logged</div>
          <div className="mt-1 font-mono-code text-2xl font-semibold">
            {formatHours(totalMins)}
          </div>
        </div>
        <div className="rounded-2xl border border-[#e7e7e2] bg-[#c4f041]/25 p-5">
          <div className="text-xs text-[#3b4d00]">Unbilled Billable</div>
          <div className="mt-1 font-mono-code text-2xl font-semibold">
            {formatCurrency(unbilledCents)}
          </div>
        </div>
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5">
          <div className="text-xs text-[#666]">Active Projects</div>
          <div className="mt-1 font-mono-code text-2xl font-semibold">
            {state.projects.length}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5">
        <h2 className="text-sm font-semibold mb-4">Hours by Project</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="hours" fill="#c4f041" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed printable table */}
      <div className="rounded-2xl border border-[#e7e7e2] bg-white overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#e7e7e2] bg-[#fafaf8] uppercase text-[#777]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3 text-right">Duration</th>
              <th className="px-4 py-3 text-right">Billable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0eb]">
            {state.timeEntries.map((t) => {
              const proj = state.projects.find((p) => p.id === t.projectId);
              return (
                <tr key={t.id}>
                  <td className="px-4 py-2.5 font-mono-code text-[#666]">
                    {t.startedAt.slice(0, 10)}
                  </td>
                  <td className="px-4 py-2.5 font-medium">{proj?.name ?? "—"}</td>
                  <td className="px-4 py-2.5 text-[#444]">{t.description}</td>
                  <td className="px-4 py-2.5 text-right font-mono-code">
                    {formatHours(Math.round(t.durationSeconds / 60))}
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
    </div>
  );
}
