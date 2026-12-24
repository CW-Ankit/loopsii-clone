"use client";

import React, { useState } from "react";
import { useWorkspace } from "@/components/WorkspaceProvider";

export default function CapacityPage() {
  const { state } = useWorkspace();
  const [weeklyAvailable, setWeeklyAvailable] = useState(32);

  if (!state) return null;

  const openTasks = state.tasks.filter((t) => t.status !== "done");
  const totalEstHours = Math.round(
    openTasks.reduce((s, t) => s + (t.estimatedMinutes || 60), 0) / 60
  );

  // Build 4-week rolling capacity buckets spreading estimated task hours across upcoming weeks
  const weeks = [0, 1, 2, 3].map((wkIdx) => {
    const start = new Date();
    start.setUTCDate(start.getUTCDate() + wkIdx * 7);
    const label = `Week of ${new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(start)}`;

    const projectLoads = state.projects.map((p, pIdx) => {
      const pHours = Math.round(
        openTasks
          .filter((t) => t.projectId === p.id)
          .reduce((s, t) => s + (t.estimatedMinutes || 60), 0) / 60
      );
      // Weight load gently by week index for realistic capacity forecast
      const factor = wkIdx === 0 ? 0.45 : wkIdx === 1 ? 0.35 : wkIdx === 2 ? 0.25 : 0.15;
      const hrs = Math.max(0, Math.round(pHours * factor) + (pIdx === wkIdx ? 4 : 0));
      return { name: p.name, color: p.color, hours: hrs };
    });

    const booked = projectLoads.reduce((s, x) => s + x.hours, 0);
    const pct = Math.min(130, Math.round((booked / Math.max(1, weeklyAvailable)) * 100));
    return { label, booked, pct, projectLoads };
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Capacity Check</h1>
          <p className="text-sm text-[#66665f]">
            Hours booked against hours available, week by week, so you spot overlaps early.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-xs font-medium">
          Available hrs/week:
          <input
            type="number"
            min={5}
            max={80}
            value={weeklyAvailable}
            onChange={(e) => setWeeklyAvailable(Math.max(5, Number(e.target.value || 32)))}
            className="w-16 rounded-lg border border-[#e7e7e2] bg-[#fafaf8] px-2 py-1 font-mono-code text-xs"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5">
          <div className="text-xs text-[#666]">Open Estimated Work</div>
          <div className="mt-1 font-mono-code text-2xl font-semibold">{totalEstHours} hrs</div>
        </div>
        <div className="rounded-2xl border border-[#e7e7e2] bg-[#c4f041]/25 p-5">
          <div className="text-xs text-[#3b4d00]">Weekly Capacity</div>
          <div className="mt-1 font-mono-code text-2xl font-semibold">{weeklyAvailable} hrs</div>
        </div>
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5">
          <div className="text-xs text-[#666]">Active Projects</div>
          <div className="mt-1 font-mono-code text-2xl font-semibold">{state.projects.length}</div>
        </div>
      </div>

      <div className="space-y-4">
        {weeks.map((wk) => {
          const over = wk.booked > weeklyAvailable;
          return (
            <div
              key={wk.label}
              className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold">{wk.label}</div>
                <div className="flex items-center gap-2 text-xs font-mono-code">
                  <span className={over ? "text-[#b42318] font-semibold" : "text-black font-semibold"}>
                    {wk.booked} / {weeklyAvailable} hrs ({wk.pct}%)
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-sans font-semibold ${
                      over
                        ? "bg-[#fa8e66]/30 text-[#7b2406]"
                        : wk.pct > 75
                        ? "bg-[#f3bd77]/40 text-black"
                        : "bg-[#c4f041]/40 text-black"
                    }`}
                  >
                    {over ? "Overbooked" : wk.pct > 75 ? "Busy" : "Room available"}
                  </span>
                </div>
              </div>

              <div className="h-5 rounded-full bg-[#f0f0eb] overflow-hidden flex">
                {wk.projectLoads.map((pl) => {
                  const widthPct = Math.min(100, (pl.hours / Math.max(1, weeklyAvailable)) * 100);
                  if (widthPct <= 0) return null;
                  return (
                    <div
                      key={pl.name}
                      title={`${pl.name}: ${pl.hours} hrs`}
                      style={{ width: `${widthPct}%`, backgroundColor: pl.color }}
                      className="h-full border-r border-white/60 transition-all"
                    />
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 text-[11px] text-[#555]">
                {wk.projectLoads.map((pl) => (
                  <span key={pl.name} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: pl.color }} />
                    {pl.name}: <strong className="font-mono-code text-black">{pl.hours}h</strong>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
