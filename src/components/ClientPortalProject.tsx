"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2, MessageSquare, Video } from "lucide-react";
import type { LoopsiiState } from "@/lib/types";
import { BrandMark } from "./BrandMark";
import { StatusBadge } from "./StatusBadge";
import { formatCurrency, formatDuration } from "@/lib/utils";

type PortalTab =
  | "deliverables"
  | "phases"
  | "plan"
  | "documents"
  | "invoices"
  | "meetings"
  | "recordings"
  | "tasks";

export function ClientPortalProject({
  initialState,
  projectId,
}: {
  initialState: LoopsiiState;
  projectId: string;
}) {
  const [state, setState] = useState(initialState);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<PortalTab>("deliverables");

  const project = state.projects.find((p) => p.id === projectId || p.slug === projectId);
  if (!project) {
    return (
      <div className="min-h-screen bg-[#f6f6f4] p-10 text-center">
        <p className="text-sm text-[#666]">Project portal not found.</p>
        <Link href="/portal" className="text-sm underline mt-2 inline-block">
          Back to portal
        </Link>
      </div>
    );
  }

  const refresh = async () => {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  };

  const reviewDeliverable = async (
    id: string,
    status: "approved" | "changes_requested"
  ) => {
    await fetch(`/api/deliverables/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        feedback: feedbackMap[id] ?? "",
        actorName: state.clients.find((c) => c.id === project.clientId)?.name ?? "Client",
      }),
    });
    await refresh();
  };

  const delivs = state.deliverables.filter((d) => d.projectId === project.id);
  const phases = state.phases.filter((ph) => ph.projectId === project.id);
  const milestones = state.milestones.filter((m) => m.projectId === project.id);
  const docs = state.documents.filter((d) => d.projectId === project.id && d.clientVisible);
  const invs = state.invoices.filter((i) => i.projectId === project.id);
  const meetings = state.meetings.filter((m) => m.projectId === project.id);
  const recs = state.recordings.filter((r) => r.projectId === project.id && r.clientVisible);
  const tasks = state.tasks.filter((t) => t.projectId === project.id && t.clientVisible);

  // Timeline helper for Plan tab
  const allDates = [
    project.startDate,
    project.dueDate,
    ...phases.flatMap((p) => [p.startDate, p.endDate]),
  ]
    .filter(Boolean)
    .map((d) => new Date(d).getTime());
  const minMs = Math.min(...allDates, Date.now() - 14 * 86_400_000);
  const maxMs = Math.max(...allDates, Date.now() + 28 * 86_400_000);
  const spanMs = Math.max(86_400_000 * 7, maxMs - minMs);
  const pctFor = (d: string) =>
    Math.min(100, Math.max(0, ((new Date(d).getTime() - minMs) / spanMs) * 100));

  return (
    <div className="min-h-screen bg-[#f6f6f4] p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <BrandMark href="/" size="md" />
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666] hover:text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Projects
          </Link>
        </header>

        <div className="rounded-3xl border border-[#e7e7e2] bg-white p-6 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: project.color }} />
            <h1 className="text-2xl font-semibold tracking-[-0.03em]">
              {project.name}
            </h1>
            <StatusBadge value={project.status} />
          </div>
          <p className="text-sm text-[#555]">{project.description}</p>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-[#e7e7e2]">
          {(
            [
              ["deliverables", "Deliverables"],
              ["phases", "Phases"],
              ["plan", "Plan"],
              ["documents", "Documents"],
              ["invoices", "Invoices"],
              ["meetings", "Meetings"],
              ["recordings", "Recordings"],
              ["tasks", "Tasks"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition whitespace-nowrap ${
                tab === id
                  ? "border-black text-black"
                  : "border-transparent text-[#666] hover:text-black"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "deliverables" && (
          <div className="space-y-4">
            {delivs.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-base font-semibold">{d.title}</div>
                    <div className="text-xs text-[#666]">
                      {d.description || d.fileName}
                    </div>
                  </div>
                  <StatusBadge value={d.status} />
                </div>
                {d.feedback && (
                  <div className="rounded-xl bg-[#fafaf8] border border-[#e7e7e2] p-3 text-xs text-[#444]">
                    {d.feedback}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    value={feedbackMap[d.id] ?? ""}
                    onChange={(e) =>
                      setFeedbackMap((prev) => ({ ...prev, [d.id]: e.target.value }))
                    }
                    placeholder="Leave optional feedback..."
                    className="flex-1 min-w-[200px] rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-xs outline-none focus:border-black"
                  />
                  <button
                    onClick={() => reviewDeliverable(d.id, "changes_requested")}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#e7e7e2] bg-white px-3 py-2 text-xs font-medium hover:border-black"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Request Changes
                  </button>
                  <button
                    onClick={() => reviewDeliverable(d.id, "approved")}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "phases" && (
          <div className="space-y-3">
            {phases.map((ph) => (
              <div
                key={ph.id}
                className="rounded-2xl border border-[#e7e7e2] bg-white p-4 flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-semibold">{ph.name}</div>
                  <div className="text-xs font-mono-code text-[#666]">
                    {ph.startDate} → {ph.endDate}
                  </div>
                </div>
                <StatusBadge value={ph.status} />
              </div>
            ))}
          </div>
        )}

        {tab === "plan" && (
          <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-4 overflow-x-auto">
            <h2 className="text-sm font-semibold">Shared Timeline &amp; Milestones</h2>
            <div className="min-w-[520px] space-y-3">
              {phases.map((ph) => {
                const left = pctFor(ph.startDate);
                const width = Math.max(8, pctFor(ph.endDate) - left);
                return (
                  <div key={ph.id} className="space-y-1">
                    <div className="text-xs font-medium text-[#333]">{ph.name}</div>
                    <div className="relative h-7 rounded-lg bg-[#fafaf8] border border-[#e7e7e2]">
                      <div
                        className="absolute top-1 bottom-1 rounded-md flex items-center px-2 text-[10px] font-semibold text-black truncate"
                        style={{ left: `${left}%`, width: `${width}%`, background: ph.color }}
                      >
                        {ph.startDate.slice(5)} → {ph.endDate.slice(5)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#f0f0eb]">
              {milestones.map((m) => (
                <span
                  key={m.id}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    m.completed
                      ? "border-[#9cc423] bg-[#c4f041]/35 line-through"
                      : "border-[#e7e7e2] bg-[#fafaf8]"
                  }`}
                >
                  ◆ {m.title} ({m.dueDate.slice(5)})
                </span>
              ))}
            </div>
          </div>
        )}

        {tab === "documents" && (
          <div className="space-y-3">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl border border-[#e7e7e2] bg-white p-5 flex items-center justify-between"
              >
                <div>
                  <Link
                    href={`/portal/projects/${project.id}/docs/${doc.id}`}
                    className="text-sm font-semibold hover:underline"
                  >
                    {doc.title}
                  </Link>
                  <div className="text-xs text-[#666] capitalize">{doc.type}</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge value={doc.status} />
                  <Link
                    href={`/portal/projects/${project.id}/docs/${doc.id}`}
                    className="rounded-xl bg-[#c4f041] px-3 py-1.5 text-xs font-semibold text-black"
                  >
                    {doc.status === "signed" ? "View" : "Open"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "invoices" && (
          <div className="space-y-3">
            {invs.map((inv) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}`}
                className="flex items-center justify-between rounded-2xl border border-[#e7e7e2] bg-white p-4 hover:border-black"
              >
                <div>
                  <div className="font-mono-code text-sm font-semibold">{inv.number}</div>
                  <div className="text-xs text-[#666]">Due {inv.dueDate}</div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge value={inv.status} />
                  <span className="font-mono-code font-semibold">
                    {formatCurrency(inv.totalCents, inv.currency)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {tab === "meetings" && (
          <div className="space-y-3">
            {meetings.length === 0 ? (
              <p className="text-sm text-[#666]">No shared meetings yet.</p>
            ) : (
              meetings.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Calendar className="h-4 w-4 text-[#6ea100]" />
                      {m.title}
                    </div>
                    <StatusBadge value={m.status} />
                  </div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    {m.summary || m.brief}
                  </p>
                  {m.actionItems.length > 0 && (
                    <div className="pt-1 space-y-1">
                      {m.actionItems.map((a) => (
                        <div key={a.id} className="text-xs text-[#444]">
                          • {a.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "recordings" && (
          <div className="grid gap-3 md:grid-cols-2">
            {recs.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[#e7e7e2] bg-white p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Video className="h-4 w-4 text-[#6ea100]" />
                  {r.title}
                </div>
                <div className="font-mono-code text-xs text-[#666]">
                  {formatDuration(r.durationSeconds)}
                </div>
                <p className="text-xs text-[#555]">{r.summary}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "tasks" && (
          <div className="rounded-2xl border border-[#e7e7e2] bg-white divide-y divide-[#f0f0eb]">
            {tasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4 text-sm">
                <span>{t.title}</span>
                <StatusBadge value={t.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
