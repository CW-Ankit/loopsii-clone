"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Plus,
  Share2,
} from "lucide-react";
import { useWorkspace } from "./WorkspaceProvider";
import { StatusBadge } from "./StatusBadge";
import { ScreenRecorder } from "./ScreenRecorder";
import { cn, formatCurrency, formatDuration } from "@/lib/utils";

const TABS = [
  { id: "tasks", label: "Tasks" },
  { id: "phases", label: "Phases" },
  { id: "plan", label: "Gantt Plan" },
  { id: "documents", label: "Documents" },
  { id: "deliverables", label: "Deliverables" },
  { id: "recordings", label: "Recordings" },
  { id: "activity", label: "Activity" },
];

export function ProjectWorkspace({
  slug,
  activeTab = "tasks",
}: {
  slug: string;
  activeTab?: string;
}) {
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  const [newTask, setNewTask] = useState("");
  const [newPhase, setNewPhase] = useState("");
  const [newMilestone, setNewMilestone] = useState("");
  const [newDeliv, setNewDeliv] = useState("");
  const [newDelivUrl, setNewDelivUrl] = useState("");

  if (!state) return null;
  const project = state.projects.find((p) => p.slug === slug || p.id === slug);
  if (!project) {
    return (
      <div className="space-y-2">
        <Link href="/projects" className="text-sm underline">
          ← Back to projects
        </Link>
        <p className="text-sm text-[#666]">Project not found.</p>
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
  const projActs = state.activityEvents.filter((a) => a.projectId === project.id);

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
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66665f] hover:text-black"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
      </Link>

      {/* Project header */}
      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: project.color }}
            />
            <h1 className="text-2xl font-semibold tracking-[-0.03em]">
              {project.name}
            </h1>
            <StatusBadge value={project.status} />
          </div>
          <p className="text-xs text-[#66665f]">
            {client?.company ?? "Internal"} · {project.billingType} ·{" "}
            {formatCurrency(project.budgetCents)} · Due {project.dueDate}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/portal/projects/${project.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-xs font-medium hover:border-black"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Preview Portal
          </Link>
          <button
            onClick={sharePortal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-3.5 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
          >
            <Share2 className="h-3.5 w-3.5" /> Share with Client
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#e7e7e2]">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <Link
              key={t.id}
              href={`/projects/${project.slug}/${t.id}`}
              className={cn(
                "px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition",
                active
                  ? "border-black text-black"
                  : "border-transparent text-[#66665f] hover:text-black"
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      {/* Tab Body */}
      {activeTab === "tasks" && (
        <div className="space-y-4">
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
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add task to this project..."
              className="flex-1 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-sm outline-none focus:border-black"
            />
            <button className="inline-flex items-center gap-1.5 rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> Add Task
            </button>
          </form>

          <div className="rounded-2xl border border-[#e7e7e2] bg-white divide-y divide-[#f0f0eb]">
            {projTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={async () => {
                      await fetch(`/api/tasks/${task.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          status: task.status === "done" ? "todo" : "done",
                        }),
                      });
                      await refresh();
                    }}
                    className={
                      task.status === "done" ? "text-[#6ea100]" : "text-[#bbb]"
                    }
                  >
                    <CheckCircle2 className="h-4.5 w-4.5" />
                  </button>
                  <span
                    className={cn(
                      "text-sm truncate",
                      task.status === "done" && "line-through text-[#888]"
                    )}
                  >
                    {task.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge value={task.priority} />
                  <StatusBadge value={task.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "phases" && (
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
              placeholder="New phase (e.g. Launch QA)..."
              className="flex-1 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-sm outline-none focus:border-black"
            />
            <button className="rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white">
              Add Phase
            </button>
          </form>
          <div className="grid gap-3 md:grid-cols-2">
            {projPhases.map((ph) => (
              <div
                key={ph.id}
                className="rounded-2xl border border-[#e7e7e2] bg-white p-4 flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ background: ph.color }}
                    />
                    <span className="text-sm font-semibold">{ph.name}</span>
                  </div>
                  <div className="text-xs font-mono-code text-[#666]">
                    {ph.startDate} → {ph.endDate}
                  </div>
                </div>
                <StatusBadge value={ph.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "plan" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-4 overflow-x-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">Gantt Timeline &amp; Milestones</h2>
                <p className="text-xs text-[#66665f]">
                  Visual schedule with today marker and milestone diamonds.
                </p>
              </div>
              <span className="text-[11px] font-mono-code text-[#666]">
                {project.startDate} — {project.dueDate}
              </span>
            </div>

            <div className="relative min-w-[600px] rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-4 space-y-3">
              {/* Today line */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#fa8e66] z-10"
                style={{ left: `${todayPct}%` }}
              >
                <span className="absolute -top-0.5 -translate-x-1/2 rounded bg-[#fa8e66] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                  Today
                </span>
              </div>

              {projPhases.map((ph) => {
                const left = pctFor(ph.startDate);
                const right = pctFor(ph.endDate);
                const width = Math.max(8, right - left);
                return (
                  <div key={ph.id} className="space-y-1">
                    <div className="text-xs font-medium text-[#333]">{ph.name}</div>
                    <div className="relative h-8 rounded-lg bg-white border border-[#ecece6]">
                      <div
                        className="absolute top-1 bottom-1 rounded-md flex items-center px-2.5 text-[11px] font-semibold text-black truncate"
                        style={{
                          left: `${left}%`,
                          width: `${width}%`,
                          background: ph.color,
                        }}
                      >
                        {ph.startDate.slice(5)} → {ph.endDate.slice(5)}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Milestones strip */}
              <div className="pt-2 border-t border-[#e7e7e2] space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#777]">
                  Milestones
                </div>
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
                          ? "border-[#9cc423] bg-[#c4f041]/40 text-black line-through"
                          : "border-[#e7e7e2] bg-white text-[#333]"
                      )}
                    >
                      <span>◆</span> {m.title}
                      <span className="font-mono-code text-[10px] text-[#666]">
                        {m.dueDate.slice(5)}
                      </span>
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
                      body: JSON.stringify({
                        projectId: project.id,
                        title: newMilestone,
                        dueDate: project.dueDate,
                      }),
                    });
                    setNewMilestone("");
                    await refresh();
                  }}
                  className="flex gap-2 pt-1"
                >
                  <input
                    value={newMilestone}
                    onChange={(e) => setNewMilestone(e.target.value)}
                    placeholder="Add milestone..."
                    className="rounded-lg border border-[#e7e7e2] bg-white px-3 py-1.5 text-xs outline-none focus:border-black"
                  />
                  <button className="rounded-lg bg-black px-3 py-1.5 text-xs font-semibold text-white">
                    Add
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "documents" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Link
              href="/documents"
              className="rounded-xl bg-[#c4f041] px-3.5 py-2 text-xs font-semibold text-black"
            >
              Open Documents Hub
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {projDocs.map((d) => (
              <Link
                key={d.id}
                href={`/projects/${project.slug}/docs/${d.id}`}
                className="group rounded-2xl border border-[#e7e7e2] bg-white p-4 space-y-2 hover:border-black transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold group-hover:underline">{d.title}</span>
                  <StatusBadge value={d.status} />
                </div>
                <p className="text-xs text-[#666] line-clamp-3 whitespace-pre-line">
                  {d.content}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {activeTab === "deliverables" && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newDeliv.trim()) return;
              await fetch("/api/deliverables", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  projectId: project.id,
                  title: newDeliv,
                  url: newDelivUrl,
                }),
              });
              setNewDeliv("");
              setNewDelivUrl("");
              await refresh();
              notify("Deliverable added", "success");
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              value={newDeliv}
              onChange={(e) => setNewDeliv(e.target.value)}
              placeholder="Deliverable title..."
              className="flex-1 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-sm"
            />
            <input
              value={newDelivUrl}
              onChange={(e) => setNewDelivUrl(e.target.value)}
              placeholder="Preview URL (optional)"
              className="flex-1 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-sm"
            />
            <button className="rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white">
              Add Deliverable
            </button>
          </form>

          <div className="space-y-3">
            {projDelivs.map((del) => {
              const versions = del.versions ?? [];
              return (
                <div
                  key={del.id}
                  className="rounded-2xl border border-[#e7e7e2] bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{del.title}</span>
                        {versions.length > 0 && (
                          <span className="rounded-full bg-[#f0f0eb] px-2 py-0.5 font-mono-code text-[10px] font-semibold">
                            {versions[0].version}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#666]">{del.description || del.fileName}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {del.fileDataUrl && (
                        <a
                          href={del.fileDataUrl}
                          download={del.fileName || "deliverable"}
                          className="rounded-lg border border-[#e7e7e2] px-2.5 py-1 text-[11px] font-medium hover:border-black"
                        >
                          Download
                        </a>
                      )}
                      <label className="cursor-pointer rounded-lg bg-[#f2f2ee] px-2.5 py-1 text-[11px] font-semibold text-black hover:bg-[#c4f041]/50 transition">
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
                  {versions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-t border-[#f0f0eb] pt-2">
                      {versions.map((v) => (
                        <span
                          key={v.id}
                          className="inline-flex items-center gap-1 rounded-full bg-[#fafaf8] border border-[#e7e7e2] px-2.5 py-0.5 text-[10px] text-[#555]"
                        >
                          <strong className="font-mono-code text-black">{v.version}</strong>
                          <span>{v.fileName || v.note}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  {del.feedback && (
                    <div className="rounded-xl bg-[#fafaf8] border border-[#e7e7e2] px-3 py-2 text-xs text-[#444]">
                      Client feedback: &ldquo;{del.feedback}&rdquo;
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "recordings" && (
        <div className="space-y-4">
          <ScreenRecorder defaultProjectId={project.id} />
          <div className="grid gap-3 md:grid-cols-2">
            {projRecs.map((rec) => (
              <Link
                key={rec.id}
                href={`/recordings/${rec.id}`}
                className="rounded-2xl border border-[#e7e7e2] bg-white p-4 hover:border-black transition space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{rec.title}</span>
                  <span className="font-mono-code text-xs text-[#666]">
                    {formatDuration(rec.durationSeconds)}
                  </span>
                </div>
                <p className="text-xs text-[#666] line-clamp-2">{rec.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {activeTab === "activity" && (
        <div className="rounded-2xl border border-[#e7e7e2] bg-white divide-y divide-[#f0f0eb]">
          {projActs.length === 0 ? (
            <div className="p-6 text-sm text-[#666]">No activity yet for this project.</div>
          ) : (
            projActs.map((ev) => (
              <div key={ev.id} className="p-4 text-sm text-[#333]">
                <span className="font-semibold text-black">{ev.actorName}</span> {ev.verb}{" "}
                <span className="font-semibold text-black">{ev.targetTitle}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
