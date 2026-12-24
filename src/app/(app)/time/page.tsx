"use client";

import React, { useState } from "react";
import { Download, Play, Plus, Square, Trash2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import {
  escapeCsvCell,
  formatCurrency,
  formatDuration,
  formatHours,
} from "@/lib/utils";

export default function TimePage() {
  const { state, refresh, notify, elapsedSeconds, startTimer, stopTimer } =
    useWorkspace();
  const [desc, setDesc] = useState("");
  const [projectId, setProjectId] = useState("");
  const [minutes, setMinutes] = useState("60");
  const [billable, setBillable] = useState(true);

  if (!state) return null;

  const logManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/time", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: desc || "Manual session",
        projectId: projectId || state.projects[0]?.id,
        minutes: Number(minutes || 60),
        billable,
      }),
    });
    if (res.ok) {
      setDesc("");
      await refresh();
      notify("Time entry added", "success");
    }
  };

  const exportCsv = () => {
    const header = ["Date", "Project", "Description", "Hours", "Billable", "Value"];
    const rows = state.timeEntries.map((te) => {
      const p = state.projects.find((x) => x.id === te.projectId);
      const hrs = te.durationSeconds / 3600;
      return [
        te.startedAt.slice(0, 10),
        p?.name ?? "",
        te.description,
        hrs.toFixed(2),
        te.billable ? "Yes" : "No",
        formatCurrency(Math.round(hrs * te.hourlyRateCents)),
      ]
        .map(escapeCsvCell)
        .join(",");
    });
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "loopsii-timesheets.csv";
    a.click();
    notify("Exported CSV timesheet", "success");
  };

  const totalMins = Math.round(
    state.timeEntries.reduce((s, t) => s + t.durationSeconds, 0) / 60
  );
  const billableValue = Math.round(
    state.timeEntries
      .filter((t) => t.billable)
      .reduce((s, t) => s + (t.durationSeconds / 3600) * t.hourlyRateCents, 0)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Time Tracking</h1>
          <p className="text-sm text-[#66665f]">
            {formatHours(totalMins)} logged · {formatCurrency(billableValue)} billable
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-xs font-medium hover:border-black"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      {/* Live timer banner */}
      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono-code text-4xl font-semibold">
            {formatDuration(elapsedSeconds)}
          </div>
          <div className="text-xs text-[#66665f] mt-1">
            {state.activeTimer
              ? state.activeTimer.description
              : "Start a live timer or log hours manually below."}
          </div>
        </div>
        {state.activeTimer ? (
          <button
            onClick={stopTimer}
            className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Square className="h-4 w-4 fill-white" /> Stop &amp; Save
          </button>
        ) : (
          <button
            onClick={() =>
              startTimer({
                projectId: projectId || state.projects[0]?.id || "",
                description: desc || "Focused work",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#c4f041] px-5 py-2.5 text-sm font-semibold text-black"
          >
            <Play className="h-4 w-4 fill-black" /> Start Timer
          </button>
        )}
      </div>

      {/* Manual entry form */}
      <form
        onSubmit={logManual}
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#e7e7e2] bg-white p-4"
      >
        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="What did you work on?"
          className="flex-1 min-w-[200px] rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
        />
        <select
          value={projectId || state.projects[0]?.id || ""}
          onChange={(e) => setProjectId(e.target.value)}
          className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-xs"
        >
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          className="w-24 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-xs font-mono-code"
        />
        <span className="text-xs text-[#666]">min</span>
        <label className="inline-flex items-center gap-1.5 text-xs text-[#555] px-2">
          <input
            type="checkbox"
            checked={billable}
            onChange={(e) => setBillable(e.target.checked)}
          />
          Billable
        </label>
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Log
        </button>
      </form>

      {/* Timesheet table */}
      <div className="rounded-2xl border border-[#e7e7e2] bg-white overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e7e7e2] bg-[#fafaf8] text-[11px] uppercase text-[#777]">
            <tr>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0eb]">
            {state.timeEntries.map((te) => {
              const p = state.projects.find((x) => x.id === te.projectId);
              const amt = Math.round((te.durationSeconds / 3600) * te.hourlyRateCents);
              return (
                <tr key={te.id} className="hover:bg-[#fafaf8]">
                  <td className="px-4 py-3 font-medium">{te.description}</td>
                  <td className="px-4 py-3 text-xs text-[#666]">{p?.name}</td>
                  <td className="px-4 py-3 font-mono-code text-xs">
                    {formatHours(Math.round(te.durationSeconds / 60))}
                  </td>
                  <td className="px-4 py-3 font-mono-code text-xs font-semibold">
                    {te.billable ? formatCurrency(amt) : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {te.invoicedId ? (
                      <span className="rounded-full bg-[#c4f041]/40 px-2 py-0.5 font-medium">
                        Invoiced
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#f0f0f0] px-2 py-0.5 text-[#555]">
                        Unbilled
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={async () => {
                        await fetch(`/api/time?id=${te.id}`, { method: "DELETE" });
                        await refresh();
                      }}
                      className="text-[#888] hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4 inline" />
                    </button>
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
