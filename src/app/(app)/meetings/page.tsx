"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Plus, Sparkles } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";

export default function MeetingsPage() {
  const { state, refresh, notify } = useWorkspace();
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");

  if (!state) return null;

  const schedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const pId = projectId || state.projects[0]?.id || null;
    const proj = state.projects.find((p) => p.id === pId);
    const res = await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        projectId: pId,
        clientId: proj?.clientId ?? null,
        scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
        brief: "Pre-meeting brief auto-generated from open tasks and invoice status.",
      }),
    });
    if (res.ok) {
      setTitle("");
      await refresh();
      notify("Meeting scheduled", "success");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">
            Meetings &amp; AI Notes
          </h1>
          <p className="text-sm text-[#66665f]">
            No bot joins your calls. Paste transcripts or record clips to extract notes &amp; action items.
          </p>
        </div>
      </div>

      <form
        onSubmit={schedule}
        className="flex flex-wrap gap-2 rounded-2xl border border-[#e7e7e2] bg-white p-3.5"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Meeting title (e.g. Design Review with Maya)..."
          className="flex-1 min-w-[220px] rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
        />
        <select
          value={projectId || state.projects[0]?.id || ""}
          onChange={(e) => setProjectId(e.target.value)}
          className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-xs"
        >
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black">
          <Plus className="h-3.5 w-3.5" /> Add Meeting
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {state.meetings.map((m) => {
          const client = state.clients.find((c) => c.id === m.clientId);
          return (
            <Link
              key={m.id}
              href={`/meetings/${m.id}`}
              className="group rounded-2xl border border-[#e7e7e2] bg-white p-5 hover:border-black transition space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[15px] font-semibold group-hover:underline">
                    {m.title}
                  </div>
                  <div className="text-xs text-[#66665f] flex items-center gap-1.5 mt-0.5">
                    <Calendar className="h-3 w-3" />
                    <span suppressHydrationWarning>
                      {new Intl.DateTimeFormat("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "UTC",
                      }).format(new Date(m.scheduledAt))}
                    </span>{" "}
                    · {client?.company ?? "Internal"}
                  </div>
                </div>
                <StatusBadge value={m.status} />
              </div>

              <p className="text-xs text-[#555] line-clamp-3 leading-relaxed">
                {m.summary || m.brief}
              </p>

              {m.actionItems.length > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#c4f041]/30 px-2.5 py-1 text-[11px] font-medium text-black">
                  <Sparkles className="h-3 w-3" /> {m.actionItems.length} action item(s)
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
