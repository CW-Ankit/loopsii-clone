"use client";

import React from "react";
import Link from "next/link";
import { Video } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { ScreenRecorder } from "@/components/ScreenRecorder";
import { formatDuration } from "@/lib/utils";

export default function RecordingsPage() {
  const { state } = useWorkspace();
  if (!state) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">
          Screen &amp; Call Recordings
        </h1>
        <p className="text-sm text-[#66665f]">
          Capture quick walkthroughs directly in your browser and share watch links with clients.
        </p>
      </div>

      <ScreenRecorder />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {state.recordings.map((rec) => {
          const proj = state.projects.find((p) => p.id === rec.projectId);
          return (
            <Link
              key={rec.id}
              href={`/recordings/${rec.id}`}
              className="group rounded-2xl border border-[#e7e7e2] bg-white overflow-hidden hover:border-black transition"
            >
              <div className="h-32 bg-[#111] flex items-center justify-center relative">
                <Video className="h-8 w-8 text-[#c4f041]" />
                <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-0.5 font-mono-code text-[11px] text-white">
                  {formatDuration(rec.durationSeconds)}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <div className="text-sm font-semibold group-hover:underline">
                  {rec.title}
                </div>
                <div className="text-xs text-[#66665f]">
                  {proj?.name ?? "Workspace"} · {rec.kind}
                </div>
                <p className="text-xs text-[#555] line-clamp-2 pt-1">{rec.summary}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
