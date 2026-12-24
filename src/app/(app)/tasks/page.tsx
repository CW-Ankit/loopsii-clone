"use client";

import React, { useState } from "react";
import {
  CheckSquare,
  Columns3,
  List,
  MessageSquare,
  Play,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import type { Task, TaskStatus } from "@/lib/types";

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
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dropCol, setDropCol] = useState<TaskStatus | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  if (!state) return null;

  const filtered = state.tasks.filter(
    (t) =>
      (projectFilter === "all" || t.projectId === projectFilter) &&
      (!onlyCr || t.isChangeRequest)
  );
  const selectedTask = selectedTaskId
    ? state.tasks.find((t) => t.id === selectedTaskId) ?? null
    : null;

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
    if (selectedTaskId === id) setSelectedTaskId(null);
    await refresh();
    notify("Task deleted");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Tasks</h1>
          <p className="text-sm text-[#66665f]">
            Drag cards between columns or click any task for subtasks &amp; comments.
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
        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-5 gap-3 min-w-[960px]">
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
                className={`min-w-0 rounded-2xl border p-3 space-y-2.5 transition ${
                  isOver
                    ? "border-[#9cc423] bg-[#c4f041]/20"
                    : "border-[#e7e7e2] bg-[#fafaf8]"
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-black">{col.label}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-mono-code text-[#666] border border-[#e7e7e2]">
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
                        onClick={() => setSelectedTaskId(t.id)}
                        className="cursor-grab active:cursor-grabbing rounded-xl border border-[#e7e7e2] bg-white p-3 space-y-2 hover:border-black transition"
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
                        {(subTotal > 0 || cmtCount > 0) && (
                          <div className="flex items-center gap-3 text-[10px] text-[#666]">
                            {subTotal > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <CheckSquare className="h-3 w-3" /> {subDone}/{subTotal}
                              </span>
                            )}
                            {cmtCount > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" /> {cmtCount}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between pt-1 text-[10px] text-[#777]">
                          <span className="truncate">{proj?.name}</span>
                          <div
                            className="flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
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
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          </div>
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
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTaskId(t.id)}
                    className="cursor-pointer hover:bg-[#fafaf8]"
                  >
                    <td className="px-4 py-3 font-medium">
                      {t.title}
                      {t.isChangeRequest && (
                        <span className="ml-2 rounded bg-[#fa8e66]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#7b2406]">
                          CR
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#666]">{proj?.name}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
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
                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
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

      {selectedTask && (
        <TaskDetailDrawer
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onRefresh={refresh}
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
  onDelete,
}: {
  task: Task;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const [desc, setDesc] = useState(task.description);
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
      className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white border-l border-[#e7e7e2] shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e7e7e2] px-5 py-4">
          <div className="flex items-center gap-2">
            <StatusBadge value={task.status} />
            <StatusBadge value={task.priority} />
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-[#f2f2ee]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-6 flex-1">
          <h2 className="text-lg font-semibold leading-snug">{task.title}</h2>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#555]">Description</label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              onBlur={() => patch({ description: desc })}
              rows={3}
              className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#555]">Subtasks</div>
            {(task.subtasks ?? []).map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-[#fafaf8] border border-[#e7e7e2] px-3 py-2 text-xs"
              >
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={st.done}
                    onChange={() => patch({ toggleSubtaskId: st.id })}
                  />
                  <span className={st.done ? "line-through text-[#888]" : ""}>
                    {st.title}
                  </span>
                </label>
                <button
                  onClick={() => patch({ removeSubtaskId: st.id })}
                  className="text-[#999] hover:text-black"
                >
                  ×
                </button>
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
              <input
                value={subTitle}
                onChange={(e) => setSubTitle(e.target.value)}
                placeholder="Add subtask..."
                className="flex-1 rounded-lg border border-[#e7e7e2] bg-[#fafaf8] px-3 py-1.5 text-xs"
              />
              <button className="rounded-lg bg-black px-3 py-1.5 text-xs font-semibold text-white">
                Add
              </button>
            </form>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#555]">Comments</div>
            {(task.comments ?? []).map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 text-xs space-y-1"
              >
                <div className="flex justify-between">
                  <span className="font-semibold text-black">{c.authorName}</span>
                  <span className="text-[#888] font-mono-code text-[10px]">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-[#333]">{c.body}</p>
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
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded-lg border border-[#e7e7e2] bg-[#fafaf8] px-3 py-1.5 text-xs"
              />
              <button className="rounded-lg bg-[#c4f041] px-3 py-1.5 text-xs font-semibold text-black">
                Post
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-[#e7e7e2] p-4 flex justify-between">
          <button
            onClick={onDelete}
            className="text-xs font-medium text-red-600 hover:underline"
          >
            Delete Task
          </button>
          <button
            onClick={onClose}
            className="rounded-xl bg-black px-4 py-1.5 text-xs font-semibold text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
