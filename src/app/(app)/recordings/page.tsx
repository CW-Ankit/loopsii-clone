"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download, Upload, Video } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { ScreenRecorder } from "@/components/ScreenRecorder";
import { formatDuration } from "@/lib/utils";

export default function RecordingsPage() {
  const { state } = useWorkspace();
  const [showRecorder, setShowRecorder] = useState(false);
  if (!state) return null;

  return (
    <div className="space-y-6">
      {/* Live Loopsii Header Banner */}
      <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--app-label-primary)]">
            Record, dictate, and share
          </h1>
          <p className="text-xs text-[var(--app-ink-subtle)]">
            Capture meetings, record your screen, and dictate anywhere — no bot joins your calls.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowRecorder((v) => !v)}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f]"
          >
            <Video className="h-3.5 w-3.5" /> {showRecorder ? "Hide recorder" : "Record in browser"}
          </button>
          <Link
            href="/settings/apps"
            className="inline-flex h-[34px] items-center gap-1.5 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-4 text-xs font-medium text-[var(--app-label-primary)] hover:bg-[var(--app-surface-hover)]"
          >
            <Download className="h-3.5 w-3.5" /> Download for Windows{" "}
            <span className="rounded bg-[var(--app-surface)] px-1.5 py-0.5 text-[9.5px] text-[var(--app-ink-subtle)]">
              Beta
            </span>
          </Link>
          <Link
            href="/settings/import"
            className="inline-flex h-[34px] items-center gap-1.5 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-4 text-xs font-medium text-[var(--app-label-primary)] hover:bg-[var(--app-surface-hover)]"
          >
            <Upload className="h-3.5 w-3.5" /> Import videos
          </Link>
        </div>
      </div>

      {showRecorder && <ScreenRecorder />}

      {state.recordings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-14 text-center space-y-1.5">
          <div className="text-sm font-medium text-[var(--app-label-primary)]">
            No recordings yet
          </div>
          <p className="text-xs text-[var(--app-ink-subtle)]">
            Click &ldquo;Record in browser&rdquo; or import video/audio files to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {state.recordings.map((rec) => {
            const proj = state.projects.find((p) => p.id === rec.projectId);
            return (
              <Link
                key={rec.id}
                href={`/recordings/${rec.id}`}
                className="group rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] overflow-hidden hover:border-[var(--app-border-strong)] transition"
              >
                <div className="h-32 bg-[#1a1a1a] flex items-center justify-center relative">
                  <Video className="h-8 w-8 text-[#dff760]" />
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-0.5 font-mono-code text-[11px] text-white">
                    {formatDuration(rec.durationSeconds)}
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <div className="text-sm font-semibold text-[var(--app-label-primary)] group-hover:underline">
                    {rec.title}
                  </div>
                  <div className="text-xs text-[var(--app-ink-subtle)]">
                    {proj?.name ?? "Workspace"} · {rec.kind}
                  </div>
                  <p className="text-xs text-[var(--app-ink-muted)] line-clamp-2 pt-1">
                    {rec.summary}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
