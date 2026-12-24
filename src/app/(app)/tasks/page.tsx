"use client";

import React, { useState } from "react";
import { Columns3, List, Play, Plus, Trash2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import type { TaskStatus } from "@/lib/types";

const STATUSES: Array<{ key: TaskStatus; label: string }> = [
  { key: "backlog", label: "Backlog" },
  { key: "todo", label: "To do" },
  { key: "in_progress", label: "In progress" },
  { key: "review", label: "In review" },
  { key: "done", label: "Done" },
];

export default function TasksPage() {
  const { state, refresh, notify, startTimer } = useWorkspace();
  const [view, setView] = useState<"board" | "list">("board");
  const [projectFilter, setProjectFilter] = useState("all");
  const [onlyCr, setOnlyCr] = useState(false);
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [priority, setPriority] = useState("medium");
  const [isCr, setIsCr] = useState(false);

  if (!state) return null;

  const filtered = state.tasks.filter(
    (t) =>
      (projectFilter === "all" || t.projectId === projectFilter) &&
      (!onlyCr || t.isChangeRequest)
  );

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        projectId: projectId || state.projects[0]?.id,
        priority,
        isChangeRequest: isCr,
      }),
    });
    if (res.ok) {
      setTitle("");
      setIsCr(false);
      await refresh();
      notify("Task created", "success");
    }
  };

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
    await refresh();
    notify("Task deleted");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Tasks</h1>
          <p className="text-sm text-[#66665f]">
            All tasks &amp; change requests across your active projects.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-xl border border-[#e7e7e2] bg-white px-3 py-1.5 text-xs font-medium"
          >
            <option value="all">All projects</option>
            {state.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setOnlyCr((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
              onlyCr
                ? "border-[#fa8e66] bg-[#fa8e66]/20 text-black"
                : "border-[#e7e7e2] bg-white text-[#555]"
            }`}
          >
            Change requests
          </button>
          <div className="inline-flex rounded-xl border border-[#e7e7e2] bg-white p-1">
            <button
              onClick={() => setView("board")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                view === "board" ? "bg-black text-white" : "text-[#666]"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" /> Board
            </button>
            <button
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                view === "list" ? "bg-black text-white" : "text-[#666]"
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>
        </div>
      </div>

      {/* Quick add bar */}
      <form
        onSubmit={addTask}
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#e7e7e2] bg-white p-3"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task (e.g. Refine mobile footer spacing)..."
          className="flex-1 min-w-[220px] rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
        />
        <select
          value={projectId || state.projects[0]?.id || ""}
          onChange={(e) => setProjectId(e.target.value)}
          className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-2.5 py-2 text-xs"
        >
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-2.5 py-2 text-xs"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <label className="inline-flex items-center gap-1.5 text-xs text-[#555] px-1">
          <input
            type="checkbox"
            checked={isCr}
            onChange={(e) => setIsCr(e.target.checked)}
          />
          CR
        </label>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </form>

      {view === "board" ? (
        <div className="grid gap-3 md:grid-cols-5 overflow-x-auto pb-2">
          {STATUSES.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.key);
            return (
              <div
                key={col.key}
                className="min-w-[230px] rounded-2xl border border-[#e7e7e2] bg-[#fafaf8] p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-black">{col.label}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-mono-code text-[#666] border border-[#e7e7e2]">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t) => {
                    const proj = state.projects.find((p) => p.id === t.projectId);
                    return (
                      <div
                        key={t.id}
                        className="rounded-xl border border-[#e7e7e2] bg-white p-3 space-y-2"
                      >
                        <div className="text-[13px] font-medium leading-snug text-black">
                          {t.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge value={t.priority} />
                          {t.isChangeRequest && (
                            <span className="rounded-full bg-[#fa8e66]/25 px-2 py-0.5 text-[10px] font-semibold text-[#7b2406]">
                              Scope CR
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-1 text-[10px] text-[#777]">
                          <span className="truncate">{proj?.name}</span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() =>
                                startTimer({
                                  projectId: t.projectId,
                                  taskId: t.id,
                                  description: t.title,
                                })
                              }
                              className="p-1 hover:text-black"
                              title="Start timer"
                            >
                              <Play className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => removeTask(t.id)}
                              className="p-1 hover:text-red-600"
                              title="Delete"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <select
                          value={t.status}
                          onChange={(e) =>
                            updateStatus(t.id, e.target.value as TaskStatus)
                          }
                          className="w-full rounded-lg border border-[#e7e7e2] bg-[#fafaf8] px-2 py-1 text-[11px]"
                        >
                          {STATUSES.map((s) => (
                            <option key={s.key} value={s.key}>
                              Move to {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#e7e7e2] bg-white overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e7e7e2] bg-[#fafaf8] text-[11px] uppercase text-[#777]">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Due</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0eb]">
              {filtered.map((t) => {
                const proj = state.projects.find((p) => p.id === t.projectId);
                return (
                  <tr key={t.id} className="hover:bg-[#fafaf8]">
                    <td className="px-4 py-3 font-medium">
                      {t.title}
                      {t.isChangeRequest && (
                        <span className="ml-2 rounded bg-[#fa8e66]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#7b2406]">
                          CR
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#666]">{proj?.name}</td>
                    <td className="px-4 py-3">
                      <select
                        value={t.status}
                        onChange={(e) =>
                          updateStatus(t.id, e.target.value as TaskStatus)
                        }
                        className="rounded-lg border border-[#e7e7e2] bg-white px-2 py-1 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={t.priority} />
                    </td>
                    <td className="px-4 py-3 font-mono-code text-xs text-[#666]">
                      {t.dueDate || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => removeTask(t.id)}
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
      )}
    </div>
  );
}
