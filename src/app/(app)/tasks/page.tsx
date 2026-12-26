"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckSquare,
  Columns3,
  Eye,
  EyeOff,
  GanttChart,
  List,
  MessageSquare,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import type { Task, TaskStatus } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

/* Column order verified live on tech.loopsii.com/tasks */
const STATUSES: Array<{ key: TaskStatus; label: string; topAccent: string }> = [
  { key: "todo", label: "Todo", topAccent: "#8a8a8a" },
  { key: "in_progress", label: "In Progress", topAccent: "#9ec3d5" },
  { key: "review", label: "In Review", topAccent: "#f3bd77" },
  { key: "done", label: "Done", topAccent: "#51bd4f" },
  { key: "backlog", label: "Backlog", topAccent: "#5e5e5e" },
];

export default function TasksPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[var(--app-ink-subtle)]">Loading tasks...</div>}>
      <TasksPageInner />
    </Suspense>
  );
}

function TasksPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state, refresh, notify, startTimer, setQuickCreateModal } = useWorkspace();

  const [view, setView] = useState<"board" | "list" | "timeline">("board");
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [scopeFilter, setScopeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [groupBy, setGroupBy] = useState<"project" | "status" | "scope">("project");
  const [colorBy, setColorBy] = useState<"status" | "priority">("status");
  const [fieldsOpen, setFieldsOpen] = useState(false);
  const [showFields, setShowFields] = useState({
    dueDate: true,
    project: true,
    priority: true,
    scope: true,
    budget: true,
    estimate: false,
  });
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dropCol, setDropCol] = useState<TaskStatus | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    searchParams.get("task")
  );

  // Sync deep-link ?task=<id>
  useEffect(() => {
    const paramId = searchParams.get("task");
    if (paramId && paramId !== selectedTaskId) setSelectedTaskId(paramId);
  }, [searchParams, selectedTaskId]);

  const openTask = (id: string) => {
    setSelectedTaskId(id);
    router.replace(`/tasks?task=${encodeURIComponent(id)}`, { scroll: false });
  };
  const closeTask = () => {
    setSelectedTaskId(null);
    router.replace("/tasks", { scroll: false });
  };

  if (!state) return null;

  const scopes = Array.from(
    new Set(state.tasks.map((t) => (t.scope ?? "").trim()).filter(Boolean))
  );

  const q = search.trim().toLowerCase();
  const filtered = state.tasks.filter(
    (t) =>
      (projectFilter === "all" || t.projectId === projectFilter) &&
      (scopeFilter === "all" || (scopeFilter === "__extra__" ? t.isChangeRequest : t.scope === scopeFilter)) &&
      (statusFilter === "all" || t.status === statusFilter) &&
      (priorityFilter === "all" || t.priority === priorityFilter) &&
      (!q || `${t.title} ${t.description} ${t.scope ?? ""}`.toLowerCase().includes(q))
  );

  const selectedTask = selectedTaskId
    ? state.tasks.find((t) => t.id === selectedTaskId) ?? null
    : null;

  const updateStatus = async (id: string, status: TaskStatus) => {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await refresh();
  };

  const removeTask = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (selectedTaskId === id) closeTask();
    await refresh();
    notify("Task deleted");
  };

  return (
    <div className="space-y-4">
      {/* Unified Toolbar (fits 1280px cleanly, includes Manage fields everywhere) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <div className="relative min-w-[180px] flex-1 max-w-[230px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--app-ink-subtle)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks"
              className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] pl-9 pr-3 py-1.5 text-xs text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none focus:border-[#dff760]"
            />
          </div>

          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-2.5 py-1.5 text-xs text-[var(--app-ink-muted)]"
          >
            <option value="all">All projects</option>
            {state.projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-2.5 py-1.5 text-xs text-[var(--app-ink-muted)]"
          >
            <option value="all">All scopes</option>
            <option value="__extra__">Extra (CR)</option>
            {scopes.map((sc) => (
              <option key={sc} value={sc}>{sc}</option>
            ))}
          </select>

          {view !== "timeline" ? (
            <>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-2.5 py-1.5 text-xs text-[var(--app-ink-muted)]"
              >
                <option value="all">Any status</option>
                {STATUSES.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-2.5 py-1.5 text-xs text-[var(--app-ink-muted)]"
              >
                <option value="all">Any priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </>
          ) : (
            <>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as typeof groupBy)}
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-2.5 py-1.5 text-xs text-[var(--app-ink-muted)]"
              >
                <option value="project">Group: Project</option>
                <option value="status">Group: Status</option>
                <option value="scope">Group: Scope</option>
              </select>
              <select
                value={colorBy}
                onChange={(e) => setColorBy(e.target.value as typeof colorBy)}
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-2.5 py-1.5 text-xs text-[var(--app-ink-muted)]"
              >
                <option value="status">Color by: Status</option>
                <option value="priority">Color by: Priority</option>
              </select>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {view !== "timeline" && (
            <div className="relative">
              <button
                onClick={() => setFieldsOpen((v) => !v)}
                className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 text-xs font-medium text-[var(--app-ink-muted)] hover:text-[var(--app-label-primary)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Fields
              </button>
              {fieldsOpen && (
                <div className="absolute right-0 top-10 z-30 w-44 rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-2.5 shadow-2xl space-y-1.5 text-xs">
                  {(
                    [
                      ["dueDate", "Due date"],
                      ["project", "Project"],
                      ["priority", "Priority"],
                      ["scope", "Scope"],
                      ["budget", "Budget / Extra"],
                      ["estimate", "Estimate"],
                    ] as const
                  ).map(([k, label]) => (
                    <label key={k} className="flex items-center justify-between cursor-pointer px-1 py-0.5">
                      <span className="text-[var(--app-ink-muted)]">{label}</span>
                      <input
                        type="checkbox"
                        checked={showFields[k]}
                        onChange={(e) =>
                          setShowFields((prev) => ({ ...prev, [k]: e.target.checked }))
                        }
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setQuickCreateModal("task")}
            className="inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#dff760] px-3.5 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
          >
            <Plus className="h-3.5 w-3.5" /> New task
          </button>

          <div className="inline-flex rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-0.5">
            {(
              [
                { key: "board", label: "Board", icon: Columns3 },
                { key: "list", label: "List", icon: List },
                { key: "timeline", label: "Timeline", icon: GanttChart },
              ] as const
            ).map((v) => (
              <button
                key={v.key}
                onClick={() => setView(v.key)}
                title={v.label}
                aria-label={v.label}
                className={cn(
                  "flex h-[28px] w-[30px] items-center justify-center rounded-lg transition",
                  view === v.key
                    ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]"
                    : "text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
                )}
              >
                <v.icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* View 1: List View with Scope & Budget columns + task-level Timer */}
      {view === "list" && (
        <div className="space-y-2">
          <button
            onClick={() => setQuickCreateModal("task")}
            className="flex w-full items-center gap-2 rounded-xl border border-dashed border-[var(--app-border-strong)] px-4 py-2.5 text-xs font-medium text-[var(--app-ink-muted)] hover:border-[#dff760]/60 hover:text-[var(--app-label-primary)] transition"
          >
            <Plus className="h-3.5 w-3.5" /> New task
          </button>

          <div className="space-y-1.5">
            {filtered.map((t) => {
              const proj = state.projects.find((p) => p.id === t.projectId);
              return (
                <div
                  key={t.id}
                  onClick={() => openTask(t.id)}
                  className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-4 py-2.5 text-xs cursor-pointer hover:border-[var(--app-border-strong)] transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="truncate font-medium text-[var(--app-label-primary)]">
                      {t.title}
                    </span>
                    {showFields.scope && t.scope && (
                      <span className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-2 py-0.5 text-[10px] text-[var(--app-ink-muted)]">
                        {t.scope}
                      </span>
                    )}
                    {showFields.budget && t.isChangeRequest && (
                      <span className="rounded-full bg-[#f03a23]/20 px-2 py-0.5 text-[10px] font-semibold text-[#ff7966]">
                        Extra {t.extraPriceCents ? formatCurrency(t.extraPriceCents) : "CR"}
                      </span>
                    )}
                    {t.clientVisible && (
                      <Eye className="h-3 w-3 text-[var(--app-ink-subtle)] shrink-0" aria-label="Visible to client" />
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {showFields.project && (
                      <span className="text-[var(--app-ink-subtle)] hidden sm:inline">
                        {proj?.name ?? "—"}
                      </span>
                    )}
                    <StatusBadge value={t.status} />
                    {showFields.priority && <StatusBadge value={t.priority} />}
                    {showFields.estimate && (
                      <span className="font-mono-code text-[10.5px] text-[var(--app-ink-subtle)]">
                        {t.estimatedMinutes}m
                      </span>
                    )}
                    {showFields.dueDate && (
                      <span className="font-mono-code text-[var(--app-ink-subtle)] w-20 text-right hidden md:inline">
                        {t.dueDate || "—"}
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startTimer({ projectId: t.projectId, taskId: t.id, description: t.title });
                      }}
                      title="Start timer for task"
                      className="rounded-lg p-1 text-[var(--app-ink-subtle)] hover:bg-[#dff760]/20 hover:text-[var(--app-accent-text)]"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTask(t.id);
                      }}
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
      )}

      {/* View 2: Responsive 5-Column Board fitting cleanly at 1280px */}
      {view === "board" && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {STATUSES.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.key);
            const isOver = dropCol === col.key;
            return (
              <div
                key={col.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropCol(col.key);
                }}
                onDragLeave={() => setDropCol((v) => (v === col.key ? null : v))}
                onDrop={async (e) => {
                  e.preventDefault();
                  setDropCol(null);
                  const id = draggedId || e.dataTransfer.getData("text/plain");
                  if (id) {
                    await updateStatus(id, col.key);
                    notify(`Moved to ${col.label}`, "success");
                  }
                  setDraggedId(null);
                }}
                className={cn(
                  "relative overflow-hidden min-w-0 rounded-2xl border p-2.5 space-y-2 transition",
                  isOver
                    ? "border-[#dff760] bg-[#dff760]/10"
                    : "border-[var(--app-border)] bg-[var(--app-surface-secondary)]"
                )}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-[1px] opacity-80"
                  style={{ background: `linear-gradient(90deg, transparent, ${col.topAccent}, transparent)` }}
                />
                <div className="flex items-center justify-between px-1 pt-0.5">
                  <span className="text-[12px] font-semibold text-[var(--app-label-primary)] truncate">
                    {col.label}
                  </span>
                  <span className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-1.5 py-0.5 text-[10px] font-mono-code text-[var(--app-ink-subtle)]">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2 min-h-[80px]">
                  {colTasks.map((t) => {
                    const proj = state.projects.find((p) => p.id === t.projectId);
                    const subDone = (t.subtasks ?? []).filter((s) => s.done).length;
                    const subTotal = (t.subtasks ?? []).length;
                    const cmtCount = (t.comments ?? []).length;
                    return (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedId(t.id);
                          e.dataTransfer.setData("text/plain", t.id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDropCol(null);
                        }}
                        onClick={() => openTask(t.id)}
                        className="cursor-grab active:cursor-grabbing rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-2.5 space-y-1.5 hover:border-[var(--app-border-strong)] transition"
                      >
                        <div className="text-[12px] font-medium leading-snug text-[var(--app-label-primary)]">
                          {t.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {showFields.priority && <StatusBadge value={t.priority} />}
                          {showFields.budget && t.isChangeRequest && (
                            <span className="rounded-full bg-[#f03a23]/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#ff7966]">
                              Extra
                            </span>
                          )}
                          {showFields.scope && t.scope && (
                            <span className="rounded-full border border-[var(--app-border)] px-1.5 py-0.5 text-[9.5px] text-[var(--app-ink-subtle)]">
                              {t.scope}
                            </span>
                          )}
                        </div>
                        {(subTotal > 0 || cmtCount > 0 || showFields.dueDate) && (
                          <div className="flex items-center gap-2 text-[10px] text-[var(--app-ink-subtle)]">
                            {subTotal > 0 && (
                              <span className="inline-flex items-center gap-0.5">
                                <CheckSquare className="h-3 w-3" /> {subDone}/{subTotal}
                              </span>
                            )}
                            {cmtCount > 0 && (
                              <span className="inline-flex items-center gap-0.5">
                                <MessageSquare className="h-3 w-3" /> {cmtCount}
                              </span>
                            )}
                            {showFields.dueDate && t.dueDate && (
                              <span className="font-mono-code truncate">{t.dueDate.slice(5)}</span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between pt-0.5 text-[10px] text-[var(--app-ink-subtle)]">
                          <span className="truncate">{showFields.project ? proj?.name : ""}</span>
                          <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                            {t.clientVisible && <Eye className="h-3 w-3 opacity-60 mr-0.5" />}
                            <button
                              onClick={() => startTimer({ projectId: t.projectId, taskId: t.id, description: t.title })}
                              className="p-0.5 hover:text-[var(--app-accent-text)]"
                              title="Start timer"
                            >
                              <Play className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => removeTask(t.id)}
                              className="p-0.5 hover:text-[#f03a23]"
                              title="Delete"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View 3: Timeline */}
      {view === "timeline" && (
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 space-y-4 overflow-x-auto">
          {(groupBy === "project"
            ? state.projects.map((p) => ({
                key: p.id,
                label: p.name,
                tasks: filtered.filter((t) => t.projectId === p.id),
              }))
            : groupBy === "scope"
            ? ["__extra__", ...scopes, ""].map((sc) => ({
                key: sc || "none",
                label: sc === "__extra__" ? "Extra (Change Requests)" : sc || "No scope",
                tasks: filtered.filter((t) =>
                  sc === "__extra__" ? t.isChangeRequest : !t.isChangeRequest && (t.scope ?? "") === sc
                ),
              }))
            : STATUSES.map((s) => ({
                key: s.key,
                label: s.label,
                tasks: filtered.filter((t) => t.status === s.key),
              }))
          )
            .filter((g) => g.tasks.length > 0)
            .map((group) => (
              <div key={group.key} className="space-y-2 min-w-[640px]">
                <div className="text-xs font-semibold text-[var(--app-label-primary)] border-b border-[var(--app-border)] pb-1">
                  {group.label} ({group.tasks.length})
                </div>
                <div className="space-y-1.5">
                  {group.tasks.map((t, idx) => {
                    const barColor =
                      colorBy === "priority"
                        ? t.priority === "urgent"
                          ? "#f03a23"
                          : t.priority === "high"
                          ? "#f3bd77"
                          : "#9ec3d5"
                        : t.status === "done"
                        ? "#51bd4f"
                        : t.status === "in_progress"
                        ? "#dff760"
                        : "#9ec3d5";
                    const leftPct = (idx * 12) % 55;
                    const widthPct = Math.min(45, 22 + (t.estimatedMinutes || 60) / 10);
                    return (
                      <div
                        key={t.id}
                        onClick={() => openTask(t.id)}
                        className="grid grid-cols-12 items-center gap-3 cursor-pointer"
                      >
                        <span className="col-span-4 truncate text-xs text-[var(--app-ink-muted)] hover:text-[var(--app-label-primary)]">
                          {t.title}
                        </span>
                        <div className="col-span-8 relative h-6 rounded-full bg-[var(--app-surface)] border border-[var(--app-border)]/60 overflow-hidden">
                          <div
                            className="absolute top-0.5 bottom-0.5 rounded-full flex items-center px-2.5 text-[10px] font-semibold text-[#1b1715]"
                            style={{ left: `${leftPct}%`, width: `${widthPct}%`, background: barColor }}
                          >
                            <span className="truncate">{t.dueDate || t.status.replace("_", " ")}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>
      )}

      {selectedTask && (
        <TaskDetailDrawer
          task={selectedTask}
          onClose={closeTask}
          onRefresh={refresh}
          onStartTimer={() =>
            startTimer({
              projectId: selectedTask.projectId,
              taskId: selectedTask.id,
              description: selectedTask.title,
            })
          }
          onDelete={() => removeTask(selectedTask.id)}
        />
      )}
    </div>
  );
}

function TaskDetailDrawer({
  task,
  onClose,
  onRefresh,
  onStartTimer,
  onDelete,
}: {
  task: Task;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onStartTimer: () => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [desc, setDesc] = useState(task.description);
  const [scope, setScope] = useState(task.scope ?? "");
  const [extraPrice, setExtraPrice] = useState(
    task.extraPriceCents ? String(task.extraPriceCents / 100) : ""
  );
  const [subTitle, setSubTitle] = useState("");
  const [comment, setComment] = useState("");

  const patch = async (payload: Record<string, unknown>) => {
    await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await onRefresh();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={task.title}
        className="flex h-full w-full max-w-lg flex-col bg-[var(--app-surface)] border-l border-[var(--app-border-strong)] shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--app-border)] px-5 py-4">
          <div className="flex items-center gap-2">
            <StatusBadge value={task.status} />
            <StatusBadge value={task.priority} />
            <button
              onClick={onStartTimer}
              className="inline-flex items-center gap-1 rounded-full bg-[#dff760] px-2.5 py-1 text-[11px] font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
            >
              <Play className="h-3 w-3 fill-current" /> Start Timer
            </button>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-[var(--app-surface-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1">
          <h2 className="text-lg font-semibold text-[var(--app-label-primary)]">{task.title}</h2>

          {/* Properties Grid (Solid surface, no overlapping bleed!) */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 text-xs">
            <div>
              <label className="text-[11px] text-[var(--app-ink-subtle)]">Scope tag</label>
              <input
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                onBlur={() => patch({ scope })}
                placeholder="No scope"
                className="mt-1 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="text-[11px] text-[var(--app-ink-subtle)]">Budget</label>
              <select
                value={task.isChangeRequest ? "extra" : "in_scope"}
                onChange={(e) => patch({ isChangeRequest: e.target.value === "extra" })}
                className="mt-1 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1.5"
              >
                <option value="in_scope">In scope</option>
                <option value="extra">Extra (Change request)</option>
              </select>
            </div>
            {task.isChangeRequest && (
              <div className="col-span-2">
                <label className="text-[11px] text-[var(--app-ink-subtle)]">Extra price (USD, blank = by the hour)</label>
                <input
                  type="number"
                  step="0.01"
                  value={extraPrice}
                  onChange={(e) => setExtraPrice(e.target.value)}
                  onBlur={() =>
                    patch({ extraPriceCents: extraPrice ? Math.round(Number(extraPrice) * 100) : undefined })
                  }
                  placeholder="By the hour"
                  className="mt-1 w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1.5 font-mono-code"
                />
              </div>
            )}
            <label className="col-span-2 flex items-center justify-between border-t border-[var(--app-border)] pt-2.5 cursor-pointer">
              <span className="inline-flex items-center gap-1.5 text-[var(--app-ink-muted)]">
                {task.clientVisible ? <Eye className="h-3.5 w-3.5 text-[var(--app-accent-text)]" /> : <EyeOff className="h-3.5 w-3.5" />}
                {task.clientVisible ? "Your client can see this task" : "Hidden from client portal"}
              </span>
              <input
                type="checkbox"
                checked={task.clientVisible}
                onChange={(e) => patch({ clientVisible: e.target.checked })}
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--app-ink-muted)]">Description</label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              onBlur={() => patch({ description: desc })}
              rows={3}
              className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 text-sm outline-none focus:border-[#dff760]"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--app-ink-muted)]">
              Subtasks ({(task.subtasks ?? []).filter((s) => s.done).length}/{(task.subtasks ?? []).length})
            </div>
            {(task.subtasks ?? []).map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-[var(--app-surface-secondary)] border border-[var(--app-border)] px-3 py-2 text-xs"
              >
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={st.done} onChange={() => patch({ toggleSubtaskId: st.id })} />
                  <span className={st.done ? "line-through text-[var(--app-ink-subtle)]" : ""}>{st.title}</span>
                </label>
                <button onClick={() => patch({ removeSubtaskId: st.id })} className="text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]">×</button>
              </div>
            ))}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!subTitle.trim()) return;
                await patch({ addSubtask: subTitle.trim() });
                setSubTitle("");
              }}
              className="flex gap-2"
            >
              <input value={subTitle} onChange={(e) => setSubTitle(e.target.value)} placeholder="Add subtask..." className="flex-1 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs" />
              <button className="rounded-full border border-[var(--app-border-strong)] px-3.5 py-1.5 text-xs font-semibold">Add</button>
            </form>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--app-ink-muted)]">Comments</div>
            {(task.comments ?? []).map((c) => (
              <div key={c.id} className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[var(--app-label-primary)]">{c.authorName}</span>
                  <span className="text-[var(--app-ink-subtle)] font-mono-code text-[10px]" suppressHydrationWarning>
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-[var(--app-ink-muted)]">{c.body}</p>
              </div>
            ))}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!comment.trim()) return;
                await patch({ addComment: comment.trim() });
                setComment("");
              }}
              className="flex gap-2"
            >
              <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment..." className="flex-1 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs" />
              <button className="rounded-full bg-[#dff760] px-3.5 py-1.5 text-xs font-semibold text-[#1b1715]">Post</button>
            </form>
          </div>
        </div>

        <div className="border-t border-[var(--app-border)] p-4 flex justify-between">
          <button onClick={onDelete} className="text-xs font-medium text-[#ff7966] hover:underline">Delete Task</button>
          <button onClick={onClose} className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]">Done</button>
        </div>
      </div>
    </div>
  );
}
