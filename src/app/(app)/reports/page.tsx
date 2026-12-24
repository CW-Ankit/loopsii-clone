"use client";

import React from "react";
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

export default function ReportsPage() {
  const { state } = useWorkspace();
  if (!state) return null;

  const data = state.projects.map((p) => {
    const secs = state.timeEntries
      .filter((t) => t.projectId === p.id)
      .reduce((s, t) => s + t.durationSeconds, 0);
    const value = Math.round((secs / 3600) * p.hourlyRateCents);
    return {
      name: p.name.split(" ")[0],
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">Time Reports</h1>
        <p className="text-sm text-[#66665f]">
          Billable utilization across active clients and projects.
        </p>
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
    </div>
  );
}
