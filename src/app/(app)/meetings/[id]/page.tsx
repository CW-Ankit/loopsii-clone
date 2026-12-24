"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Share2, Sparkles } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";

export default function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  const meeting = state?.meetings.find((m) => m.id === id);

  const [transcript, setTranscript] = useState(meeting?.transcript ?? "");
  const [busy, setBusy] = useState(false);

  if (!state || !meeting) {
    return (
      <div>
        <Link href="/meetings" className="text-sm underline">
          ← Back to meetings
        </Link>
        <p className="mt-2 text-sm text-[#666]">Meeting not found.</p>
      </div>
    );
  }

  const summarize = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingId: meeting.id,
          title: meeting.title,
          transcript,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        await refresh();
        notify(`AI notes generated (${data.mode})`, "success");
      }
    } finally {
      setBusy(false);
    }
  };

  const shareNotes = async () => {
    const client = state.clients.find((c) => c.id === meeting.clientId);
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "notes",
        targetId: meeting.id,
        label: `${meeting.title} Notes`,
        toEmail: client?.email ?? "client@example.com",
      }),
    });
    if (res.ok) {
      await refresh();
      notify("Shared meeting notes link sent to Outbox", "success");
      setOutboxOpen(true);
    }
  };

  const turnIntoTask = async (text: string) => {
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: text,
        projectId: meeting.projectId ?? state.projects[0]?.id,
      }),
    });
    await refresh();
    notify("Added to project tasks", "success");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/meetings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66665f] hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Meetings
        </Link>
        <button
          onClick={shareNotes}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-xs font-medium hover:border-black"
        >
          <Share2 className="h-3.5 w-3.5" /> Share Notes Link
        </button>
      </div>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-2">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">
            {meeting.title}
          </h1>
          <StatusBadge value={meeting.status} />
        </div>
        <p className="text-xs text-[#666]">
          {new Date(meeting.scheduledAt).toLocaleString()} · Attendees:{" "}
          {meeting.attendees.join(", ")}
        </p>
      </div>

      {meeting.brief && (
        <div className="rounded-2xl border border-[#8ac8e6]/60 bg-[#bce6fa]/25 p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-[#0f3f58]">
              Pre-Meeting Brief
            </div>
            <Link
              href={`/briefs/${meeting.id}`}
              className="text-xs font-semibold text-[#0f3f58] underline"
            >
              Open Brief →
            </Link>
          </div>
          <p className="text-sm text-[#143447] whitespace-pre-line">{meeting.brief}</p>
        </div>
      )}

      {meeting.summary && (
        <div className="rounded-2xl border border-[#9cc423]/60 bg-[#c4f041]/20 p-5 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-[#2d3b00]">
            AI Summary
          </div>
          <p className="text-sm leading-relaxed text-[#1a2200]">{meeting.summary}</p>
          {meeting.actionItems.length > 0 && (
            <div className="pt-2 space-y-1.5">
              <div className="text-xs font-semibold text-[#2d3b00]">Action Items</div>
              {meeting.actionItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#6ea100]" />
                    {item.text}
                  </span>
                  <button
                    onClick={() => turnIntoTask(item.text)}
                    className="rounded-lg bg-black px-2 py-0.5 text-[10px] font-semibold text-white"
                  >
                    + Task
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Transcript</h2>
          <button
            onClick={summarize}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {busy ? "Summarizing..." : "Generate AI Notes"}
          </button>
        </div>
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={10}
          placeholder="Paste a call transcript here and click Generate AI Notes..."
          className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3.5 font-mono-code text-xs leading-relaxed outline-none focus:border-black"
        />
      </div>
    </div>
  );
}
