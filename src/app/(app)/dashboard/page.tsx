"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Play,
  Plus,
  Square,
  Sparkles,
} from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDuration, formatHours } from "@/lib/utils";

const FOLDER_ICONS = [
  "/folders/folder-196.svg",
  "/folders/folder-204.svg",
  "/folders/folder-205.svg",
  "/folders/folder-206.svg",
  "/folders/folder-207.svg",
];

export default function DashboardPage() {
  const { state, elapsedSeconds, startTimer, stopTimer, setAskOpen, refresh, notify } =
    useWorkspace();

  if (!state) return null;

  const paidCents = state.invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.totalCents, 0);
  const awaitingCents = state.invoices
    .filter((i) => i.status === "sent")
    .reduce((s, i) => s + i.totalCents, 0);
  const overdueCents = state.invoices
    .filter((i) => i.status === "overdue")
    .reduce((s, i) => s + i.totalCents, 0);
  const totalMinutes = Math.round(
    state.timeEntries.reduce((s, t) => s + t.durationSeconds, 0) / 60
  );
  const openTasks = state.tasks.filter((t) => t.status !== "done");
  const upcomingMeetings = state.meetings.filter((m) => m.status === "upcoming");

  const markTaskDone = async (taskId: string) => {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    if (res.ok) {
      await refresh();
      notify("Task completed", "success");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-[#66665f] -mb-1">
            Good to see you back,
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-black">
            {state.user.name.split(" ")[0]}&apos;s workspace
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAskOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-xs font-medium text-black hover:border-black"
          >
            <Sparkles className="h-3.5 w-3.5" /> Daily Briefing
          </button>
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-black px-3.5 py-2 text-xs font-semibold text-white hover:bg-black/85"
          >
            <Plus className="h-3.5 w-3.5" /> New Invoice
          </Link>
        </div>
      </div>

      {/* KPI Money & Time Strip */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e7e7e2] bg-[#c4f041]/25 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#3b4d00]">
            <span>Paid</span>
            <img src="/dashboard/glyph-paid.svg" alt="" className="h-4 w-4" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-semibold text-black">
            {formatCurrency(paidCents)}
          </div>
          <div className="mt-1 text-[11px] text-[#4b5f08]">
            {state.invoices.filter((i) => i.status === "paid").length} paid invoice(s)
          </div>
        </div>

        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#66665f]">
            <span>Awaiting Payment</span>
            <img src="/dashboard/glyph-awaiting.svg" alt="" className="h-4 w-4" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-semibold text-black">
            {formatCurrency(awaitingCents)}
          </div>
          <div className="mt-1 text-[11px] text-[#777]">
            {state.invoices.filter((i) => i.status === "sent").length} sent invoice(s)
          </div>
        </div>

        <div className="rounded-2xl border border-[#fa8e66]/45 bg-[#fa8e66]/10 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#7b2406]">
            <span>Overdue</span>
            <img src="/dashboard/glyph-overdue.svg" alt="" className="h-4 w-4" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-semibold text-black">
            {formatCurrency(overdueCents)}
          </div>
          <div className="mt-1 text-[11px] text-[#7b2406]">
            {state.invoices.filter((i) => i.status === "overdue").length} needs follow-up
          </div>
        </div>

        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#66665f]">
            <span>Tracked Hours</span>
            <Clock className="h-4 w-4 text-[#66665f]" />
          </div>
          <div className="mt-2 font-mono-code text-2xl font-semibold text-black">
            {formatHours(totalMinutes)}
          </div>
          <div className="mt-1 text-[11px] text-[#777]">
            Goal: {formatCurrency(state.workspace.monthlyIncomeGoalCents)}/mo
          </div>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left 2 cols */}
        <div className="lg:col-span-2 space-y-5">
          {/* Active Projects */}
          <section className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Active Projects</h2>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#66665f] hover:text-black"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {state.projects.slice(0, 3).map((proj, idx) => {
                const client = state.clients.find((c) => c.id === proj.clientId);
                const projTasks = state.tasks.filter((t) => t.projectId === proj.id);
                const doneCount = projTasks.filter((t) => t.status === "done").length;
                return (
                  <Link
                    key={proj.id}
                    href={`/projects/${proj.slug}`}
                    className="group rounded-2xl border border-[#e7e7e2] bg-[#fafaf8] p-4 hover:border-black transition flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <img
                        src={FOLDER_ICONS[idx % FOLDER_ICONS.length]}
                        alt=""
                        className="h-8 w-8"
                      />
                      <StatusBadge value={proj.status} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-black group-hover:underline">
                        {proj.name}
                      </div>
                      <div className="text-xs text-[#66665f]">
                        {client?.company ?? "Internal"}
                      </div>
                    </div>
                    <div className="mt-auto pt-2 flex items-center justify-between text-[11px] text-[#66665f] border-t border-[#e7e7e2]">
                      <span>
                        {doneCount}/{projTasks.length} tasks
                      </span>
                      <span className="font-mono-code">Due {proj.dueDate.slice(5)}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Priority Tasks */}
          <section className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">
                Open Tasks ({openTasks.length})
              </h2>
              <Link
                href="/tasks"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#66665f] hover:text-black"
              >
                Open board <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-[#f0f0eb]">
              {openTasks.slice(0, 6).map((task) => {
                const proj = state.projects.find((p) => p.id === task.projectId);
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => markTaskDone(task.id)}
                        className="text-[#999] hover:text-black shrink-0"
                        title="Mark done"
                      >
                        <CheckCircle2 className="h-4.5 w-4.5" />
                      </button>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-black flex items-center gap-2">
                          <span>{task.title}</span>
                          {task.isChangeRequest && (
                            <span className="rounded bg-[#fa8e66]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#7b2406]">
                              Scope CR
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#777]">
                          {proj?.name} {task.dueDate ? `· Due ${task.dueDate}` : ""}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge value={task.priority} />
                      <button
                        onClick={() =>
                          startTimer({
                            projectId: task.projectId,
                            taskId: task.id,
                            description: task.title,
                          })
                        }
                        className="rounded-lg p-1.5 text-[#666] hover:bg-[#c4f041]/40 hover:text-black"
                        title="Start timer for task"
                      >
                        <Play className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Live Timer Card */}
          <section className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#66665f]">
                Focus Timer
              </span>
              <span className="font-mono-code text-xs text-[#777]">
                {state.activeTimer ? "LIVE" : "IDLE"}
              </span>
            </div>
            <div className="font-mono-code text-4xl font-semibold tracking-tight text-black">
              {formatDuration(elapsedSeconds)}
            </div>
            <p className="text-xs text-[#66665f]">
              {state.activeTimer
                ? state.activeTimer.description
                : "Click play to start tracking billable hours."}
            </p>
            {state.activeTimer ? (
              <button
                onClick={stopTimer}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-2 text-xs font-semibold text-white"
              >
                <Square className="h-3.5 w-3.5 fill-white" /> Stop &amp; Save Entry
              </button>
            ) : (
              <button
                onClick={() =>
                  startTimer({
                    projectId: state.projects[0]?.id ?? "",
                    description: "Deep work session",
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c4f041] py-2 text-xs font-semibold text-black"
              >
                <Play className="h-3.5 w-3.5 fill-black" /> Start Timer
              </button>
            )}
          </section>

          {/* Upcoming Meetings + Pre-meeting Brief */}
          <section className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Upcoming Calls</h2>
              <Link
                href="/meetings"
                className="text-xs font-medium text-[#66665f] hover:text-black"
              >
                All
              </Link>
            </div>
            <div className="space-y-2.5">
              {upcomingMeetings.map((m) => (
                <Link
                  key={m.id}
                  href={`/meetings/${m.id}`}
                  className="block rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 hover:border-black transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-black truncate">
                      {m.title}
                    </span>
                    <Calendar className="h-3.5 w-3.5 text-[#666] shrink-0" />
                  </div>
                  <div className="mt-1 text-[11px] text-[#66665f] line-clamp-2">
                    {m.brief || "Pre-meeting brief ready."}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Recent Activity */}
          <section className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Recent Activity</h2>
              <Link
                href="/activity"
                className="text-xs font-medium text-[#66665f] hover:text-black"
              >
                Feed
              </Link>
            </div>
            <div className="space-y-2.5">
              {state.activityEvents.slice(0, 5).map((ev) => (
                <div key={ev.id} className="text-xs text-[#444] leading-snug">
                  <span className="font-semibold text-black">{ev.actorName}</span>{" "}
                  {ev.verb}{" "}
                  <span className="font-medium text-black">{ev.targetTitle}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
