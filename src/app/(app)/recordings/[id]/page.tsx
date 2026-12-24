"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Share2, Video } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatDuration } from "@/lib/utils";

export default function RecordingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  const rec = state?.recordings.find((r) => r.id === id);

  if (!state || !rec) {
    return (
      <div>
        <Link href="/recordings" className="text-sm underline">
          ← Back to recordings
        </Link>
        <p className="mt-2 text-sm text-[#666]">Recording not found.</p>
      </div>
    );
  }

  const share = async () => {
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "watch",
        targetId: rec.id,
        label: rec.title,
        toEmail: state.clients[0]?.email ?? "client@example.com",
      }),
    });
    if (res.ok) {
      await refresh();
      notify("Watch link sent to Outbox", "success");
      setOutboxOpen(true);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <Link
          href="/recordings"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66665f] hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Recordings
        </Link>
        <button
          onClick={share}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black"
        >
          <Share2 className="h-3.5 w-3.5" /> Share Watch Link
        </button>
      </div>

      <div className="rounded-3xl border border-[#e7e7e2] bg-[#111] h-72 flex flex-col items-center justify-center gap-3 text-white">
        <Video className="h-12 w-12 text-[#c4f041]" />
        <div className="text-lg font-semibold">{rec.title}</div>
        <div className="font-mono-code text-xs text-white/70">
          {formatDuration(rec.durationSeconds)} · {rec.kind}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-2">
          <h2 className="text-sm font-semibold">AI Summary</h2>
          <p className="text-sm text-[#444] leading-relaxed">{rec.summary}</p>
        </div>
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-2">
          <h2 className="text-sm font-semibold">Transcript</h2>
          <p className="text-xs font-mono-code text-[#555] leading-relaxed whitespace-pre-line">
            {rec.transcript}
          </p>
        </div>
      </div>
    </div>
  );
}
