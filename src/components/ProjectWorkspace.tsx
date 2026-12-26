"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Play,
  Plus,
  Search,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";
import { StatusBadge } from "./StatusBadge";
import { ScreenRecorder } from "./ScreenRecorder";
import { cn, formatCurrency, formatDuration } from "@/lib/utils";

/* Exact 7 tabs verified on tech.loopsii.com/projects/<slug> */
const TABS = [
  { id: "overview", label: "Overview" },
  { id: "plan", label: "Plan" },
  { id: "tasks", label: "Tasks" },
  { id: "deliverables", label: "Deliverables" },
  { id: "activity", label: "Activity" },
  { id: "recordings", label: "Recordings" },
  { id: "documents", label: "Documents" },
];

export function ProjectWorkspace({
  slug,
  activeTab = "overview",
}: {
  slug: string;
  activeTab?: string;
}) {
  const { state, refresh, notify, setOutboxOpen, startTimer, setAskOpen } = useWorkspace();
  const [newTask, setNewTask] = useState("");
  const [taskShow, setTaskShow] = useState<"all" | "requests">("all");
  const [taskSearch, setTaskSearch] = useState("");
  const [taskPriority, setTaskPriority] = useState("all");
  const [newPhase, setNewPhase] = useState("");
  const [newMilestone, setNewMilestone] = useState("");
  const [newDeliv, setNewDeliv] = useState("");
  const [newDelivUrl, setNewDelivUrl] = useState("");
  const [delivKind, setDelivKind] = useState<"send" | "request">("send");
  const [shareOpen, setShareOpen] = useState(false);

  if (!state) return null;
  const project = state.projects.find((p) => p.slug === slug || p.id === slug);
  if (!project) {
    return (
      <div className="space-y-2">
        <Link href="/projects" className="text-sm underline">← Back to projects</Link>
        <p className="text-sm text-[var(--app-ink-subtle)]">Project not found.</p>
      </div>
    );
  }

  const client = state.clients.find((c) => c.id === project.clientId);
  const projTasks = state.tasks.filter((t) => t.projectId === project.id);
  const projPhases = state.phases.filter((ph) => ph.projectId === project.id);
  const projMilestones = state.milestones.filter((m) => m.projectId === project.id);
  const projDocs = state.documents.filter((d) => d.projectId === project.id);
  const projDelivs = state.deliverables.filter((d) => d.projectId === project.id);
  const projRecs = state.recordings.filter((r) => r.projectId === project.id);
  const projTime = state.timeEntries.filter((te) => te.projectId === project.id);
  const projActs = state.activityEvents.filter((a) => a.projectId === project.id);
  const projMeetings = state.meetings.filter((m) => m.projectId === project.id);

  const trackedSecs = projTime.reduce((s, te) => s + te.durationSeconds, 0);
  const trackedH = Math.floor(trackedSecs / 3600);
  const trackedM = Math.round((trackedSecs % 3600) / 60);

  const resolvedTab = activeTab === "phases" ? "plan" : TABS.some((t) => t.id === activeTab) ? activeTab : "overview";

  const filteredProjTasks = projTasks.filter(
    (t) =>
      (taskShow === "all" || t.isChangeRequest) &&
      (taskPriority === "all" || t.priority === taskPriority) &&
      (!taskSearch.trim() || t.title.toLowerCase().includes(taskSearch.toLowerCase()))
  );

  const sharePortal = async () => {
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "portal",
        targetId: project.id,
        label: `${project.name} Client Portal`,
        toEmail: client?.email ?? "client@example.com",
      }),
    });
    if (res.ok) {
      await refresh();
      setShareOpen(false);
      notify("Shareable portal link created in Outbox", "success");
      setOutboxOpen(true);
    }
  };

  // Gantt range helper
  const allDates = [
    project.startDate,
    project.dueDate,
    ...projPhases.flatMap((p) => [p.startDate, p.endDate]),
    ...projMilestones.map((m) => m.dueDate),
  ]
    .filter(Boolean)
    .map((d) => new Date(d).getTime());
  const minMs = Math.min(...allDates, Date.now() - 14 * 86_400_000);
  const maxMs = Math.max(...allDates, Date.now() + 28 * 86_400_000);
  const spanMs = Math.max(86_400_000 * 7, maxMs - minMs);
  const pctFor = (dateIso: string) =>
    Math.min(100, Math.max(0, ((new Date(dateIso).getTime() - minMs) / spanMs) * 100));
  const todayPct = pctFor(new Date().toISOString());

  return (
    <div className="space-y-5">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Projects
      </Link>

      {/* Project Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="h-3 w-3 rounded-full shrink-0" style={{ background: project.color || "#dff760" }} />
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--app-label-primary)]">
            {project.name}
          </h1>
          <StatusBadge value={project.status} />
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/portal/projects/${project.id}`}
            className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-3.5 text-xs font-medium hover:bg-[var(--app-surface-hover)]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Preview portal
          </Link>
          <button
            onClick={() => setShareOpen(true)}
            className="inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
          >
            <Share2 className="h-3.5 w-3.5" /> Share
          </button>
        </div>
      </div>

      {/* Exact 7 Project Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--app-border)]">
        {TABS.map((t) => {
          const active = resolvedTab === t.id;
          return (
            <Link
              key={t.id}
              href={t.id === "overview" ? `/projects/${project.slug}` : `/projects/${project.slug}/${t.id}`}
              className={cn(
                "px-3.5 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition",
                active
                  ? "border-[#dff760] text-[var(--app-label-primary)]"
                  : "border-transparent text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {resolvedTab === "overview" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            {/* Invite Client Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-4 py-3.5">
              <div className="text-xs">
                <strong className="text-[var(--app-label-primary)]">{client?.company ?? "Your client"}</strong>{" "}
                <span className="text-[var(--app-ink-subtle)]">can follow this project.</span>
              </div>
              <button
                onClick={sharePortal}
                className="rounded-full bg-[#dff760] px-3.5 py-1.5 text-xs font-semibold text-[#1b1715]"
              >
                Invite your client
              </button>
            </div>

            {/* 3 KPIs */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4">
                <div className="text-[11px] text-[var(--app-ink-subtle)]">Total time tracked</div>
                <div className="mt-1 font-mono-code text-xl font-semibold text-[var(--app-label-primary)]">
                  {trackedH}h {trackedM}m
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4">
                <div className="text-[11px] text-[var(--app-ink-subtle)]">Estimated budget</div>
                <div className="mt-1 font-mono-code text-xl font-semibold text-[var(--app-label-primary)]">
                  {formatCurrency(project.budgetCents)}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4">
                <div className="text-[11px] text-[var(--app-ink-subtle)]">Upcoming meeting</div>
                <div className="mt-1 text-xs font-medium text-[var(--app-label-primary)] truncate">
                  {projMeetings.find((m) => m.status === "upcoming")?.title ?? "None scheduled"}
                </div>
              </div>
            </div>

            {/* Tasks summary */}
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Tasks ({projTasks.length})</h2>
                <Link href={`/projects/${project.slug}/tasks`} className="text-xs text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]">
                  View all
                </Link>
              </div>
              {projTasks.slice(0, 5).map((t) => (
                <Link
                  key={t.id}
                  href={`/tasks?task=${encodeURIComponent(t.id)}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2 text-xs hover:border-[var(--app-border-strong)]"
                >
                  <span className="truncate font-medium text-[var(--app-label-primary)]">{t.title}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {t.isChangeRequest && (
                      <span className="rounded-full bg-[#f03a23]/20 px-2 py-0.5 text-[10px] font-semibold text-[#ff7966]">Extra</span>
                    )}
                    <StatusBadge value={t.status} />
                  </div>
                </Link>
              ))}
            </div>

            {/* Recent recordings */}
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Recent recordings</h2>
                <Link href={`/projects/${project.slug}/recordings`} className="text-xs text-[var(--app-ink-subtle)]">View all</Link>
              </div>
              {projRecs.length === 0 ? (
                <p className="text-xs text-[var(--app-ink-subtle)] py-4 text-center">
                  No recent recordings — your screen and meeting recordings will appear here.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {projRecs.slice(0, 2).map((r) => (
                    <Link key={r.id} href={`/recordings/${r.id}`} className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 text-xs hover:border-[var(--app-border-strong)]">
                      <div className="font-semibold text-[var(--app-label-primary)]">{r.title}</div>
                      <div className="font-mono-code text-[10.5px] text-[var(--app-ink-subtle)]">{formatDuration(r.durationSeconds)}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Metadata Panel */}
          <aside className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--app-ink-subtle)]">Stage</span>
                <StatusBadge value={project.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--app-ink-subtle)]">Client</span>
                {client ? (
                  <Link href={`/clients/${client.id}`} className="font-medium underline text-[var(--app-label-primary)]">
                    {client.company}
                  </Link>
                ) : (
                  <span>—</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--app-ink-subtle)]">Start Date</span>
                <span className="font-mono-code text-[var(--app-label-primary)]">{project.startDate || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--app-ink-subtle)]">Due date</span>
                <span className="font-mono-code text-[var(--app-label-primary)]">{project.dueDate || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--app-ink-subtle)]">Hourly rate</span>
                <span className="font-mono-code text-[var(--app-label-primary)]">{formatCurrency(project.hourlyRateCents)}/h</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold flex items-center gap-1.5 text-[var(--app-label-primary)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--app-accent-text)]" /> What Loopsii knows
                </span>
                <button
                  onClick={() => setAskOpen(true)}
                  className="rounded-full border border-[var(--app-border-strong)] px-2.5 py-0.5 text-[11px] font-medium hover:bg-[var(--app-surface-hover)]"
                >
                  Build
                </button>
              </div>
              <p className="text-[var(--app-ink-subtle)] leading-relaxed">
                {projTasks.length} tasks · {projDocs.length} docs · {projDelivs.length} deliverables · {projRecs.length} recordings linked for AI context.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-2 text-xs">
              <div className="font-semibold text-[var(--app-label-primary)]">Project history</div>
              {projActs.length === 0 ? (
                <p className="text-[var(--app-ink-subtle)]">
                  Your actions related to this project will appear here.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {projActs.slice(0, 6).map((a) => (
                    <div key={a.id} className="text-[11px] text-[var(--app-ink-muted)] leading-snug">
                      <strong className="text-[var(--app-label-primary)]">{a.actorName}</strong> {a.verb}{" "}
                      <span className="text-[var(--app-label-primary)]">{a.targetTitle}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Tab 2: Plan (Phases + Gantt + Milestones) */}
      {resolvedTab === "plan" && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newPhase.trim()) return;
              await fetch("/api/phases", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newPhase, projectId: project.id }),
              });
              setNewPhase("");
              await refresh();
              notify("Phase added", "success");
            }}
            className="flex gap-2"
          >
            <input
              value={newPhase}
              onChange={(e) => setNewPhase(e.target.value)}
              placeholder="Add phase (e.g. Launch QA)..."
              className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 py-2 text-xs outline-none focus:border-[#dff760]"
            />
            <button className="rounded-full bg-[#dff760] px-4 py-2 text-xs font-semibold text-[#1b1715]">
              + Add phase
            </button>
          </form>

          <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-4 overflow-x-auto">
            <div className="relative min-w-[580px] rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 space-y-3">
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#dff760]/70 z-10"
                style={{ left: `${todayPct}%` }}
              >
                <span className="absolute -top-0.5 -translate-x-1/2 rounded-full bg-[#dff760] px-1.5 py-0.5 text-[9px] font-semibold text-[#1b1715]">
                  Today
                </span>
              </div>

              {projPhases.map((ph) => {
                const left = pctFor(ph.startDate);
                const right = pctFor(ph.endDate);
                const width = Math.max(8, right - left);
                return (
                  <div key={ph.id} className="space-y-1">
                    <div className="text-xs font-medium text-[var(--app-label-primary)]">{ph.name}</div>
                    <div className="relative h-8 rounded-lg bg-[var(--app-surface-secondary)] border border-[var(--app-border)]">
                      <div
                        className="absolute top-1 bottom-1 rounded-md flex items-center px-2.5 text-[11px] font-semibold text-[#1b1715] truncate"
                        style={{ left: `${left}%`, width: `${width}%`, background: ph.color || "#dff760" }}
                      >
                        {ph.startDate.slice(5)} → {ph.endDate.slice(5)}
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="pt-2 border-t border-[var(--app-border)] space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--app-ink-subtle)]">Milestones</div>
                <div className="flex flex-wrap gap-2">
                  {projMilestones.map((m) => (
                    <button
                      key={m.id}
                      onClick={async () => {
                        await fetch("/api/milestones", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: m.id, completed: !m.completed }),
                        });
                        await refresh();
                      }}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                        m.completed
                          ? "border-[#dff760]/60 bg-[#dff760]/20 text-[var(--app-label-primary)] line-through"
                          : "border-[var(--app-border)] bg-[var(--app-surface-secondary)] text-[var(--app-ink-muted)]"
                      )}
                    >
                      <span>◆</span> {m.title} <span className="font-mono-code text-[10px] opacity-70">{m.dueDate.slice(5)}</span>
                    </button>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newMilestone.trim()) return;
                    await fetch("/api/milestones", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ projectId: project.id, title: newMilestone, dueDate: project.dueDate }),
                    });
                    setNewMilestone("");
                    await refresh();
                  }}
                  className="flex gap-2 pt-1"
                >
                  <input value={newMilestone} onChange={(e) => setNewMilestone(e.target.value)} placeholder="Add milestone..." className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs outline-none focus:border-[#dff760]" />
                  <button className="rounded-full border border-[var(--app-border-strong)] px-3.5 py-1.5 text-xs font-semibold">Add</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Tasks (with Search, Priority, Show: All / Requests, and Task-level Timer!) */}
      {resolvedTab === "tasks" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--app-ink-subtle)]" />
              <input value={taskSearch} onChange={(e) => setTaskSearch(e.target.value)} placeholder="Search project tasks" className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] pl-9 pr-3 py-1.5 text-xs outline-none focus:border-[#dff760]" />
            </div>
            <select value={taskShow} onChange={(e) => setTaskShow(e.target.value as "all" | "requests")} className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs">
              <option value="all">Show: All tasks</option>
              <option value="requests">Show: Requests (Extra)</option>
            </select>
            <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)} className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs">
              <option value="all">Any priority</option>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
            </select>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newTask.trim()) return;
              await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: newTask, projectId: project.id }),
              });
              setNewTask("");
              await refresh();
              notify("Task added", "success");
            }}
            className="flex gap-2"
          >
            <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="Add task to this project..." className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 py-2 text-xs outline-none focus:border-[#dff760]" />
            <button className="inline-flex items-center gap-1 rounded-full bg-[#dff760] px-4 py-2 text-xs font-semibold text-[#1b1715]">
              <Plus className="h-3.5 w-3.5" /> Add Task
            </button>
          </form>

          <div className="space-y-1.5">
            {filteredProjTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={async () => {
                      await fetch(`/api/tasks/${task.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ status: task.status === "done" ? "todo" : "done" }),
                      });
                      await refresh();
                    }}
                    className={task.status === "done" ? "text-[#51bd4f]" : "text-[var(--app-ink-subtle)]"}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                  <Link href={`/tasks?task=${encodeURIComponent(task.id)}`} className={cn("truncate font-medium hover:underline", task.status === "done" && "line-through text-[var(--app-ink-subtle)]")}>
                    {task.title}
                  </Link>
                  {task.isChangeRequest && (
                    <span className="rounded-full bg-[#f03a23]/20 px-2 py-0.5 text-[10px] font-semibold text-[#ff7966]">Extra</span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge value={task.priority} />
                  <StatusBadge value={task.status} />
                  <button
                    onClick={() => startTimer({ projectId: project.id, taskId: task.id, description: task.title })}
                    title="Start timer"
                    className="rounded-lg p-1 text-[var(--app-ink-subtle)] hover:text-[var(--app-accent-text)]"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Deliverables (Send vs Request + Version Uploads) */}
      {resolvedTab === "deliverables" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5 text-xs">
              {(["send", "request"] as const).map((k) => (
                <button key={k} onClick={() => setDelivKind(k)} className={cn("rounded-full px-3 py-1 font-medium capitalize", delivKind === k ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]" : "text-[var(--app-ink-subtle)]")}>{k}</button>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newDeliv.trim()) return;
                await fetch("/api/deliverables", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    projectId: project.id,
                    title: delivKind === "request" ? `Request: ${newDeliv}` : newDeliv,
                    url: newDelivUrl,
                  }),
                });
                setNewDeliv("");
                setNewDelivUrl("");
                await refresh();
                notify("Deliverable added", "success");
              }}
              className="flex flex-1 flex-wrap gap-2"
            >
              <input value={newDeliv} onChange={(e) => setNewDeliv(e.target.value)} placeholder={delivKind === "request" ? "Asset requested from client..." : "Deliverable name..."} className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs" />
              <input value={newDelivUrl} onChange={(e) => setNewDelivUrl(e.target.value)} placeholder="Preview URL (optional)" className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs" />
              <button className="rounded-full bg-[#dff760] px-4 py-2 text-xs font-semibold text-[#1b1715]">+ New deliverable</button>
            </form>
          </div>

          <div className="space-y-3">
            {projDelivs.map((del) => {
              const versions = del.versions ?? [];
              return (
                <div key={del.id} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--app-label-primary)]">{del.title}</span>
                        {versions.length > 0 && (
                          <span className="rounded-full bg-[var(--app-surface)] px-2 py-0.5 font-mono-code text-[10px] border border-[var(--app-border)]">{versions[0].version}</span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--app-ink-subtle)]">{del.description || del.fileName}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {del.fileDataUrl && (
                        <a href={del.fileDataUrl} download={del.fileName || "deliverable"} className="rounded-full border border-[var(--app-border-strong)] px-3 py-1 text-[11px] font-medium">Download</a>
                      )}
                      <label className="cursor-pointer rounded-full border border-[var(--app-border-strong)] px-3 py-1 text-[11px] font-semibold hover:bg-[var(--app-surface-hover)]">
                        + Upload v{Math.max(2, versions.length + 1)}
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 2_000_000) {
                              notify("File exceeds 2MB prototype limit — use a URL instead", "error");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onloadend = async () => {
                              await fetch(`/api/deliverables/${del.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  addVersion: {
                                    fileName: file.name,
                                    fileDataUrl: typeof reader.result === "string" ? reader.result : undefined,
                                    note: `Uploaded ${file.name}`,
                                  },
                                }),
                              });
                              await refresh();
                              notify(`Uploaded new version (${file.name})`, "success");
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                      <StatusBadge value={del.status} />
                    </div>
                  </div>
                  {del.feedback && (
                    <div className="rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] px-3 py-2 text-xs text-[var(--app-ink-muted)]">
                      Client feedback: &ldquo;{del.feedback}&rdquo;
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 5: Activity */}
      {resolvedTab === "activity" && (
        <div className="space-y-3">
          {projTime.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-10 text-center text-xs text-[var(--app-ink-subtle)]">
              No time logged for this project yet.
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] divide-y divide-[var(--app-border)]/60">
              {projTime.map((te) => (
                <div key={te.id} className="flex items-center justify-between px-4 py-3 text-xs">
                  <span className="font-medium text-[var(--app-label-primary)]">{te.description}</span>
                  <span className="font-mono-code text-[var(--app-ink-subtle)]">{formatDuration(te.durationSeconds)}</span>
                </div>
              ))}
            </div>
          )}
          <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] divide-y divide-[var(--app-border)]/60">
            {projActs.map((ev) => (
              <div key={ev.id} className="px-4 py-3 text-xs text-[var(--app-ink-muted)]">
                <strong className="text-[var(--app-label-primary)]">{ev.actorName}</strong> {ev.verb}{" "}
                <strong className="text-[var(--app-label-primary)]">{ev.targetTitle}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Recordings */}
      {resolvedTab === "recordings" && (
        <div className="space-y-4">
          <ScreenRecorder defaultProjectId={project.id} />
          <div className="grid gap-3 md:grid-cols-2">
            {projRecs.map((rec) => (
              <Link key={rec.id} href={`/recordings/${rec.id}`} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 hover:border-[var(--app-border-strong)] transition space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--app-label-primary)]">{rec.title}</span>
                  <span className="font-mono-code text-xs text-[var(--app-ink-subtle)]">{formatDuration(rec.durationSeconds)}</span>
                </div>
                <p className="text-xs text-[var(--app-ink-muted)] line-clamp-2">{rec.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Tab 7: Documents */}
      {resolvedTab === "documents" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Link href="/documents" className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]">
              + New document
            </Link>
          </div>
          {projDocs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-10 text-center text-xs text-[var(--app-ink-subtle)]">
              No documents yet · Proposals, agreements, briefs and notes for this project will show here.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {projDocs.map((d) => (
                <Link key={d.id} href={`/projects/${project.slug}/docs/${d.id}`} className="group rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-2 hover:border-[var(--app-border-strong)] transition">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[var(--app-label-primary)] group-hover:underline">{d.title}</span>
                    <StatusBadge value={d.status} />
                  </div>
                  <p className="text-xs text-[var(--app-ink-muted)] line-clamp-3 whitespace-pre-line">{d.content}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Solid Share Modal (Zero translucent bleed!) */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShareOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Share project" onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--app-label-primary)]">Share this project with your client</h2>
              <button onClick={() => setShareOpen(false)} className="rounded-lg p-1 hover:bg-[var(--app-surface-hover)]"><X className="h-4 w-4" /></button>
            </div>
            <p className="text-xs text-[var(--app-ink-subtle)]">
              Generate a client portal invite link for <strong className="text-[var(--app-label-primary)]">{client?.company ?? "your client"}</strong>. Only items marked visible to client appear.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShareOpen(false)} className="rounded-full border border-[var(--app-border-strong)] px-4 py-2 text-xs font-medium">Cancel</button>
              <button onClick={sharePortal} className="rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715]">Start sharing</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
