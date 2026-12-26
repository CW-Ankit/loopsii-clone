"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  CheckSquare,
  ChevronDown,
  FileText,
  Home,
  LayoutGrid,
  Play,
  Plus,
  Search,
  Square,
  Timer,
  Users,
  Video,
} from "lucide-react";
import { LoopsiiButton, LoopsiiDoubleLoop } from "./LoopsiiSvg";

const HEATMAP_ROWS = [
  [3, 4, 2, 4, 3, 1, 0],
  [2, 4, 3, 4, 4, 2, 1],
  [4, 2, 4, 3, 2, 1, 1],
  [3, 4, 4, 2, 1, 0, 0],
  [1, 0, 0, -1, -1, -1, -1],
];

const HEATMAP_LEVEL_BG: Record<number, string> = {
  [-1]: "transparent",
  0: "#f1f1ef",
  1: "#d9d9d6",
  2: "#8a8a86",
  3: "#40403e",
  4: "#111110",
};

const RECORDINGS = [
  {
    title: "Design system kickoff with Northwind",
    tag: "Northwind design system",
    tagBg: "#e3d9f7",
    tagText: "#45306e",
    date: "Dec 24, 2026 · 15:30 – 16:08",
    duration: "38 min",
    type: "call" as const,
  },
  {
    title: "Weekly sync with Harbor & Vale",
    tag: "Harbor & Vale booking site",
    tagBg: "#e8f3b7",
    tagText: "#3a4508",
    date: "Dec 24, 2026 · 15:30 – 16:01",
    duration: "31 min",
    type: "call" as const,
  },
  {
    title: "Booking flow walkthrough",
    tag: "Harbor & Vale booking site",
    tagBg: "#e8f3b7",
    tagText: "#3a4508",
    date: "Dec 23, 2026 · 16:10",
    duration: "4 min",
    type: "screen" as const,
  },
  {
    title: "Logo review with Pixelbrew",
    tag: "Pixelbrew brand refresh",
    tagBg: "#d2effc",
    tagText: "#124c66",
    date: "Dec 22, 2026 · 12:00 – 12:23",
    duration: "23 min",
    type: "call" as const,
  },
];

const WAVEFORM = [28, 52, 34, 70, 48, 86, 62, 40, 74, 58, 30, 68, 80, 46, 56, 72, 36, 60, 42, 78, 32, 50, 64, 38];

function formatElapsed(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AppDemoSection() {
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [selectedProject, setSelectedProject] = useState("Project");
  const [activeNav, setActiveNav] = useState("Home");
  const [hoveredCell, setHoveredCell] = useState<{ day: number; count: number } | null>(null);
  const [askExpanded, setAskExpanded] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  return (
    <section
      className="relative py-[calc(90*var(--lp-s))] overflow-hidden"
      style={{
        backgroundColor: "#f0f0f0",
        backgroundImage:
          "radial-gradient(circle at 20% 22%, rgba(196,240,65,0.45) 0%, transparent 40%), radial-gradient(circle at 82% 18%, rgba(196,240,65,0.35) 0%, transparent 38%), radial-gradient(circle at 50% 80%, rgba(196,240,65,0.32) 0%, transparent 48%), radial-gradient(rgba(196,240,65,0.28) 1.5px, transparent 1.5px)",
        backgroundSize: "100% 100%, 100% 100%, 100% 100%, 16px 16px",
      }}
    >
      <div className="lp-container">
        <div className="text-center mb-[calc(44*var(--lp-s))]">
          <h2 className="lp-h2 text-black tracking-[-0.03em]">
            That&apos;s why Loopsii exists
          </h2>
        </div>

        {/* Workspace showcase framed over 5 pastel plates */}
        <div className="relative mx-auto max-w-[1360px]" role="region" aria-label="Sample Loopsii workspace">
          {/* 5 colored rounded backing plates */}
          <div className="hidden sm:grid grid-cols-6 gap-0 rounded-[26px] overflow-hidden shadow-sm">
            <div className="col-span-2 h-[calc(370*var(--lp-s))] min-h-[260px] bg-[#bce6fa]" />
            <div className="col-span-2 h-[calc(370*var(--lp-s))] min-h-[260px] bg-[#c4f041]" />
            <div className="col-span-2 h-[calc(370*var(--lp-s))] min-h-[260px] bg-[#fa8e66]" />
            <div className="col-span-3 h-[calc(390*var(--lp-s))] min-h-[275px] bg-[#aac2aa]" />
            <div className="col-span-3 h-[calc(390*var(--lp-s))] min-h-[275px] bg-[#f3bd77]" />
          </div>

          {/* Floating frosted glass bezel containing the real app preview */}
          <div className="sm:absolute sm:inset-x-[3.5%] sm:top-[5%] sm:bottom-[6.5%] flex items-center justify-center">
            <div
              className="relative w-full h-full rounded-[26px] border border-white/80 p-2 sm:p-2.5 flex flex-col overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.55)",
                backdropFilter: "blur(16px)",
                boxShadow: "0 40px 90px -40px rgba(0,0,0,0.35)",
              }}
            >
              <div className="relative w-full h-full bg-[#fcfcfb] rounded-[18px] border border-black/5 flex overflow-hidden min-h-[420px]">
                {/* Left Icon Rail */}
                <aside className="hidden sm:flex w-[48px] shrink-0 border-r border-black/6 flex-col items-center justify-between py-3 bg-[#fbfbfa]">
                  <div className="flex flex-col items-center gap-2.5">
                    <div className="w-7 h-7 flex items-center justify-center mb-1">
                      <LoopsiiDoubleLoop className="w-6 h-5 text-black" />
                    </div>
                    {[
                      { id: "Search", icon: Search },
                      { id: "Home", icon: Home },
                      { id: "Timer", icon: Timer },
                      { id: "Tasks", icon: CheckSquare },
                      { id: "Projects", icon: LayoutGrid },
                      { id: "Clients", icon: Users },
                      { id: "Recordings", icon: Video },
                      { id: "Docs", icon: FileText },
                    ].map(({ id, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveNav(id)}
                        title={id}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${
                          activeNav === id
                            ? "bg-black/8 text-black"
                            : "text-black/45 hover:text-black hover:bg-black/5"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 stroke-[1.9]" />
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col items-center gap-2.5">
                    <button
                      type="button"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-black/45 hover:text-black"
                      aria-label="Notifications"
                    >
                      <Bell className="w-3.5 h-3.5 stroke-[1.9]" />
                    </button>
                    <div className="w-6 h-6 rounded-full bg-[#c4f041] flex items-center justify-center text-[9px] font-bold text-black">
                      MO
                    </div>
                  </div>
                </aside>

                {/* Main Workspace Area */}
                <div className="flex-1 flex flex-col min-w-0 bg-white relative">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between px-4 sm:px-6 h-12 border-b border-black/5 shrink-0">
                    <div className="text-[12px] font-medium text-black/75">{activeNav}</div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTimerRunning((r) => !r)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#c4f041] px-3 py-1 text-[11px] font-semibold text-black hover:bg-[#d2f555] transition cursor-pointer"
                      >
                        <span className="w-4 h-4 rounded-full bg-black/10 flex items-center justify-center">
                          {timerRunning ? (
                            <Square className="w-2 h-2 fill-black text-black" />
                          ) : (
                            <Play className="w-2 h-2 fill-black text-black ml-[1px]" />
                          )}
                        </span>
                        {timerRunning ? formatElapsed(elapsed) : "Start Timer"}
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-full border border-black/12 bg-white px-2.5 py-1 text-[11px] font-medium text-black/80 hover:border-black/30 transition cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> New
                      </button>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex-1 px-4 sm:px-7 py-4 sm:py-5 overflow-y-auto space-y-4">
                    {activeNav === "Home" && (
                      <>
                        <h3 className="text-center text-[22px] sm:text-[28px] font-semibold tracking-[-0.03em] text-black">
                          Deep in it, Maya
                        </h3>

                        {/* Top 3 cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {/* Card 1: Time tracker */}
                          <div
                            className="rounded-[14px] border border-black/7 p-3.5 flex flex-col justify-between min-h-[126px] relative overflow-hidden"
                            style={{
                              background:
                                "radial-gradient(circle at 72% 85%, rgba(196,240,65,0.42) 0%, rgba(255,255,255,0.98) 64%)",
                            }}
                          >
                            <div className="flex items-center justify-between text-[11px] text-black/60">
                              <span className="font-medium">Time tracker</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedProject((p) =>
                                    p === "Project" ? "Northwind" : p === "Northwind" ? "Harbor & Vale" : "Project"
                                  )
                                }
                                className="inline-flex items-center gap-0.5 text-black/70 font-medium cursor-pointer"
                              >
                                {selectedProject} <ChevronDown className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTimerRunning((r) => !r)}
                              className="self-start inline-flex items-center gap-2 mt-4 cursor-pointer group"
                            >
                              <span className="w-7 h-7 rounded-full bg-[#c4f041] flex items-center justify-center group-hover:scale-105 transition">
                                {timerRunning ? (
                                  <Square className="w-2.5 h-2.5 fill-black text-black" />
                                ) : (
                                  <Play className="w-2.5 h-2.5 fill-black text-black ml-[1px]" />
                                )}
                              </span>
                              <span className="text-[16px] font-semibold tracking-[-0.02em] text-black">
                                {timerRunning ? formatElapsed(elapsed) : "Start"}
                              </span>
                            </button>
                          </div>

                          {/* Card 2: Upcoming meetings */}
                          <div className="rounded-[14px] border border-black/7 bg-white p-3.5 flex flex-col justify-between min-h-[126px]">
                            <div className="text-[11px] font-medium text-black/60">Upcoming meetings</div>
                            <div className="flex items-start gap-3 mt-2">
                              <div className="shrink-0 leading-none">
                                <div className="text-[22px] font-semibold tracking-[-0.03em] text-black">31</div>
                                <div className="text-[9px] text-black/50 mt-0.5">Dec<br />Thu</div>
                              </div>
                              <div className="space-y-2 flex-1 min-w-0">
                                <div className="border-l-2 border-[#a882f5] pl-2">
                                  <div className="text-[10.5px] font-semibold text-black truncate">
                                    Component workshop with Northwind
                                  </div>
                                  <div className="text-[9.5px] text-black/45">10:00 – 11:00</div>
                                </div>
                                <div className="border-l-2 border-[#d9e54b] pl-2">
                                  <div className="text-[10.5px] font-semibold text-black truncate">
                                    Weekly sync with Harbor &amp; Vale
                                  </div>
                                  <div className="text-[9.5px] text-black/45">15:30 – 16:00</div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Card 3: Total this month */}
                          <div className="rounded-[14px] border border-black/7 bg-white p-3.5 flex flex-col justify-between min-h-[126px]">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-medium text-black/60">Total this month</span>
                              {hoveredCell && (
                                <span className="text-[9px] font-medium bg-black text-white px-1.5 py-0.5 rounded-full">
                                  Dec {hoveredCell.day}: {hoveredCell.count}
                                </span>
                              )}
                            </div>
                            <div className="flex items-end justify-between gap-2 mt-2">
                              <div className="leading-none">
                                <div className="text-[22px] font-semibold tracking-[-0.03em] text-black">96</div>
                                <div className="text-[10px] font-medium text-black/65 mt-0.5">activities</div>
                              </div>
                              <div className="flex flex-col items-center gap-[3px]">
                                <div className="grid grid-cols-7 gap-[3px] text-[7px] text-black/40 font-medium text-center w-full">
                                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                                    <span key={i}>{d}</span>
                                  ))}
                                </div>
                                {HEATMAP_ROWS.map((row, ri) => (
                                  <div key={ri} className="grid grid-cols-7 gap-[3px]">
                                    {row.map((lvl, ci) => {
                                      const dayNum = ri * 7 + ci + 1;
                                      if (lvl === -1) return <span key={ci} className="w-[11px] h-[11px]" />;
                                      return (
                                        <button
                                          key={ci}
                                          type="button"
                                          onMouseEnter={() => setHoveredCell({ day: dayNum, count: lvl * 2 + 1 })}
                                          onMouseLeave={() => setHoveredCell(null)}
                                          className="w-[11px] h-[11px] rounded-full transition-transform hover:scale-125 cursor-pointer"
                                          style={{
                                            backgroundColor: HEATMAP_LEVEL_BG[lvl],
                                            border: lvl === 0 ? "1px dashed rgba(0,0,0,0.14)" : "none",
                                          }}
                                          aria-label={`Dec ${dayNum}`}
                                        />
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Recent recordings */}
                        <div className="space-y-2.5 pt-1">
                          <div className="text-[14px] font-semibold tracking-[-0.02em] text-black">
                            Recent recordings
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {RECORDINGS.map((rec) => (
                              <div key={rec.title} className="space-y-1.5 group cursor-pointer">
                                {rec.type === "call" ? (
                                  <div className="relative h-[96px] rounded-[10px] bg-[#141413] p-3 flex flex-col justify-between overflow-hidden group-hover:scale-[1.01] transition">
                                    <div className="text-[10.5px] font-medium text-white/95 leading-snug line-clamp-2 pr-4">
                                      {rec.title}
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-[2px] h-4 flex-1">
                                        {WAVEFORM.slice(0, 18).map((h, i) => (
                                          <span
                                            key={i}
                                            className="w-[2px] rounded-full bg-white/55"
                                            style={{ height: `${Math.max(20, h * 0.85)}%` }}
                                          />
                                        ))}
                                      </div>
                                      <span className="shrink-0 rounded bg-white/20 px-1.5 py-0.5 text-[8.5px] font-medium text-white">
                                        {rec.duration}
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="relative h-[96px] rounded-[10px] bg-[#f8f8f5] border border-black/8 p-2.5 flex flex-col justify-between overflow-hidden group-hover:scale-[1.01] transition">
                                    <div className="flex items-center justify-between text-[8px] font-semibold text-black/80">
                                      <span>Book a table</span>
                                      <span className="w-8 h-1 rounded-full bg-black/80" />
                                    </div>
                                    <div className="grid grid-cols-5 gap-1 mt-1 flex-1 items-center">
                                      <div className="col-span-3 grid grid-cols-4 gap-0.5">
                                        {Array.from({ length: 12 }).map((_, i) => (
                                          <span
                                            key={i}
                                            className={`h-2.5 rounded-[2px] ${
                                              i === 6 ? "bg-[#c4f041]" : "bg-black/8"
                                            }`}
                                          />
                                        ))}
                                      </div>
                                      <div className="col-span-2 flex flex-col gap-1">
                                        <div className="h-2.5 rounded bg-black/10" />
                                        <div className="h-2.5 rounded bg-[#c4f041]" />
                                        <div className="h-3 rounded-full bg-[#e8f066] mt-0.5" />
                                      </div>
                                    </div>
                                    <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[8.5px] font-medium text-white">
                                      {rec.duration}
                                    </span>
                                  </div>
                                )}

                                <div className="space-y-0.5 px-0.5">
                                  <span
                                    className="inline-block rounded-full px-1.5 py-[1px] text-[8.5px] font-medium"
                                    style={{ backgroundColor: rec.tagBg, color: rec.tagText }}
                                  >
                                    {rec.tag}
                                  </span>
                                  <div className="text-[10.5px] font-semibold text-black truncate">
                                    {rec.title}
                                  </div>
                                  <div className="text-[9px] text-black/45">{rec.date}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {activeNav === "Search" && (
                      <div className="max-w-lg mx-auto space-y-3 pt-2">
                        <div className="flex items-center gap-2 rounded-xl border border-black/12 bg-[#fafaf8] px-3.5 py-2.5 text-[12px] text-black/45">
                          <Search className="w-3.5 h-3.5" />
                          <span>Search clients, projects, tasks, calls or docs…</span>
                          <span className="ml-auto font-mono-code text-[9.5px] rounded border border-black/10 px-1.5 py-0.5">⌘K</span>
                        </div>
                        <div className="space-y-1.5">
                          {[
                            { type: "Project", label: "Northwind design system", meta: "Active · 24h logged" },
                            { type: "Recording", label: "Design system kickoff with Northwind", meta: "Dec 24 · 38 min" },
                            { type: "Document", label: "Proposal — Harbor & Vale booking site", meta: "Sent · $6,400" },
                            { type: "Task", label: "Audit spacing tokens for mobile nav", meta: "In Progress" },
                          ].map((row) => (
                            <div key={row.label} className="flex items-center justify-between rounded-xl border border-black/6 bg-white px-3.5 py-2.5 text-[11px]">
                              <div>
                                <div className="font-semibold text-black">{row.label}</div>
                                <div className="text-[9.5px] text-black/45">{row.meta}</div>
                              </div>
                              <span className="rounded-full bg-[#f1f1ee] px-2 py-0.5 text-[9px] font-medium text-black/65">{row.type}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeNav === "Timer" && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-[18px] font-semibold tracking-[-0.025em] text-black">Activity &amp; timesheet</div>
                            <div className="text-[10.5px] text-black/50">Week total: 28h 15m · $3,672 billable</div>
                          </div>
                          <span className="rounded-full bg-[#f1f1ee] px-2.5 py-1 text-[10px] font-medium text-black/70">List view</span>
                        </div>
                        <div className="rounded-xl border border-black/7 divide-y divide-black/6 bg-white">
                          {[
                            { title: "Component token architecture", project: "Northwind", dur: "2h 40m", bill: "$346" },
                            { title: "Weekly sync & feedback notes", project: "Harbor & Vale", dur: "0h 31m", bill: "$67" },
                            { title: "Responsive booking calendar QA", project: "Harbor & Vale", dur: "1h 55m", bill: "$249" },
                            { title: "Logo direction exploration v2", project: "Pixelbrew", dur: "3h 10m", bill: "$412" },
                          ].map((e) => (
                            <div key={e.title} className="flex items-center justify-between px-4 py-3 text-[11px]">
                              <div>
                                <div className="font-semibold text-black">{e.title}</div>
                                <div className="text-[9.5px] text-black/45">{e.project}</div>
                              </div>
                              <div className="text-right font-mono-code">
                                <div className="font-semibold text-black">{e.dur}</div>
                                <div className="text-[9px] text-black/45">{e.bill}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeNav === "Tasks" && (
                      <div className="space-y-3">
                        <div className="text-[18px] font-semibold tracking-[-0.025em] text-black">Tasks board</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            { col: "Todo", items: ["Send Harbor invoice", "Export brand SVG pack"] },
                            { col: "In Progress", items: ["Audit spacing tokens", "Record walkthrough Loom"] },
                            { col: "Done", items: ["Finalize color palette", "Kickoff notes shared"] },
                          ].map((group) => (
                            <div key={group.col} className="rounded-xl bg-[#f5f5f2] p-2.5 space-y-2">
                              <div className="text-[10px] font-semibold text-black/60 px-1">{group.col} · {group.items.length}</div>
                              {group.items.map((t) => (
                                <div key={t} className="rounded-lg bg-white border border-black/6 px-3 py-2.5 text-[10.5px] font-medium text-black shadow-2xs">
                                  {t}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeNav === "Projects" && (
                      <div className="space-y-3">
                        <div className="text-[18px] font-semibold tracking-[-0.025em] text-black">Projects</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            { name: "Northwind design system", client: "Northwind Labs", bg: "#e3d9f7", progress: 72 },
                            { name: "Harbor & Vale booking site", client: "Harbor & Vale", bg: "#e8f3b7", progress: 48 },
                            { name: "Pixelbrew brand refresh", client: "Pixelbrew Co.", bg: "#d2effc", progress: 86 },
                          ].map((p) => (
                            <div key={p.name} className="rounded-xl border border-black/7 bg-white p-3.5 space-y-3">
                              <span className="inline-block w-7 h-7 rounded-lg" style={{ backgroundColor: p.bg }} />
                              <div>
                                <div className="text-[11.5px] font-semibold text-black">{p.name}</div>
                                <div className="text-[9.5px] text-black/45">{p.client}</div>
                              </div>
                              <div className="space-y-1">
                                <div className="h-1.5 rounded-full bg-black/8 overflow-hidden">
                                  <div className="h-full rounded-full bg-black" style={{ width: `${p.progress}%` }} />
                                </div>
                                <div className="text-[9px] text-black/50 font-mono-code">{p.progress}% complete</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeNav === "Clients" && (
                      <div className="space-y-3">
                        <div className="text-[18px] font-semibold tracking-[-0.025em] text-black">Clients</div>
                        <div className="rounded-xl border border-black/7 divide-y divide-black/6 bg-white">
                          {[
                            { name: "Northwind Labs", contact: "Elena Park", billed: "$12,400", status: "Active" },
                            { name: "Harbor & Vale", contact: "Marcus Bell", billed: "$6,850", status: "Active" },
                            { name: "Pixelbrew Co.", contact: "Sora Tanaka", billed: "$4,200", status: "In review" },
                          ].map((c) => (
                            <div key={c.name} className="flex items-center justify-between px-4 py-3 text-[11px]">
                              <div>
                                <div className="font-semibold text-black">{c.name}</div>
                                <div className="text-[9.5px] text-black/45">{c.contact}</div>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-mono-code font-semibold text-black">{c.billed}</span>
                                <span className="rounded-full bg-[#e8f3b7] px-2 py-0.5 text-[9px] font-medium text-[#3a4508]">{c.status}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeNav === "Recordings" && (
                      <div className="space-y-2.5">
                        <div className="text-[18px] font-semibold tracking-[-0.025em] text-black">Recordings</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          {RECORDINGS.map((rec) => (
                            <div key={rec.title} className="space-y-1.5">
                              <div className="h-[88px] rounded-[10px] bg-[#141413] p-3 flex flex-col justify-between">
                                <div className="text-[10.5px] font-medium text-white/95 line-clamp-2">{rec.title}</div>
                                <span className="self-end rounded bg-white/20 px-1.5 py-0.5 text-[8.5px] text-white">{rec.duration}</span>
                              </div>
                              <div className="text-[10.5px] font-semibold text-black truncate">{rec.title}</div>
                              <div className="text-[9px] text-black/45">{rec.date}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeNav === "Docs" && (
                      <div className="space-y-3">
                        <div className="text-[18px] font-semibold tracking-[-0.025em] text-black">Documents &amp; invoices</div>
                        <div className="rounded-xl border border-black/7 divide-y divide-black/6 bg-white">
                          {[
                            { title: "Invoice #2612-01 — Northwind", kind: "Invoice", status: "Paid", amt: "$4,800" },
                            { title: "Proposal — Harbor & Vale booking site", kind: "Proposal", status: "Signed", amt: "$6,400" },
                            { title: "MSA Agreement — Pixelbrew", kind: "Agreement", status: "Sent", amt: "—" },
                          ].map((d) => (
                            <div key={d.title} className="flex items-center justify-between px-4 py-3 text-[11px]">
                              <div>
                                <div className="font-semibold text-black">{d.title}</div>
                                <div className="text-[9.5px] text-black/45">{d.kind}</div>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-mono-code font-semibold text-black">{d.amt}</span>
                                <span className="rounded-full bg-[#f1f1ee] px-2 py-0.5 text-[9px] font-medium text-black/70">{d.status}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Floating Ask Loopsii Rainbow Conic FAB */}
                  <button
                    type="button"
                    onClick={() => setAskExpanded((v) => !v)}
                    className="absolute right-4 bottom-4 z-20 flex items-center cursor-pointer group"
                    aria-label="Ask Loopsii"
                  >
                    <span className="relative flex items-center justify-center rounded-full p-[2px]">
                      <span className="lp-ask-fab-ring" />
                      <span className="relative z-10 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-2 shadow-sm text-black text-[10.5px] font-semibold">
                        <LoopsiiDoubleLoop className="w-4 h-3.5 text-black" />
                        {askExpanded && <span>Ask Loopsii</span>}
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Pulsing Inline CTA overlapping bottom plate edge */}
          <div className="relative z-30 flex justify-center -mt-[26px]">
            <div className="relative inline-flex items-center justify-center">
              <span className="lp-cta-ring" style={{ "--ring-color": "#000000", animationDelay: "0s" } as React.CSSProperties} />
              <span className="lp-cta-ring" style={{ "--ring-color": "#aac2aa", animationDelay: "0.95s" } as React.CSSProperties} />
              <span className="lp-cta-ring" style={{ "--ring-color": "#bce6fa", animationDelay: "1.9s" } as React.CSSProperties} />
              <span className="lp-cta-ring" style={{ "--ring-color": "#fa8e66", animationDelay: "2.85s" } as React.CSSProperties} />
              <div className="relative rounded-full bg-white/75 backdrop-blur-md p-1.5 border border-black/15 shadow-lg">
                <LoopsiiButton href="/sign-up" size="sm">
                  Sign up for free
                </LoopsiiButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
