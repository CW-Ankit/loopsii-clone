"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Play, Square, Video, X } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { LoopGlyph } from "@/components/BrandMark";
import {
  GlyphArch,
  GlyphAsterisk,
  GlyphCrescents,
  GlyphPulse,
} from "@/components/LoopsiiGeometricGlyphs";
import { formatDuration } from "@/lib/utils";

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Morning";
  if (hr < 18) return "Afternoon";
  return "Evening";
}

function buildMonthGrid(year: number, monthIndex: number) {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  // Monday=0 .. Sunday=6
  const startOffset = (first.getUTCDay() + 6) % 7;
  const cells: Array<{ day: number | null; iso: string | null }> = [];
  for (let i = 0; i < startOffset; i++) cells.push({ day: null, iso: null });
  for (let d = 1; d <= lastDay; d++) {
    const iso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, iso });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null, iso: null });
  return cells;
}

export default function DashboardPage() {
  const {
    state,
    elapsedSeconds,
    startTimer,
    stopTimer,
    setQuickCreateModal,
    refresh,
  } = useWorkspace();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [hideOnboardingLocal, setHideOnboardingLocal] = useState<boolean>(false);

  const now = useMemo(() => new Date(), []);
  const year = now.getUTCFullYear();
  const monthIdx = now.getUTCMonth();
  const monthGrid = useMemo(() => buildMonthGrid(year, monthIdx), [year, monthIdx]);

  if (!state) return null;

  const firstName = (state.user.name || "Friend").split(" ")[0];
  const hideOnboarding = hideOnboardingLocal || Boolean(state.workspace.hideOnboarding);

  const calendarConnected = state.connectors.some(
    (c) => c.name.toLowerCase().includes("calendar") && c.connected
  );
  const completedSteps = [
    calendarConnected,
    state.clients.length > 0,
    state.projects.length > 0,
    false,
  ].filter(Boolean).length;

  const dismissOnboarding = async () => {
    setHideOnboardingLocal(true);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { hideOnboarding: true } }),
    });
    await refresh();
  };

  // Tracked time per day (for activity dot heatmap)
  const trackedByDay = new Map<string, number>();
  for (const te of state.timeEntries) {
    const iso = te.startedAt.slice(0, 10);
    trackedByDay.set(iso, (trackedByDay.get(iso) ?? 0) + te.durationSeconds);
  }
  const activeDaysCount = trackedByDay.size;
  const upcomingMeetings = state.meetings.filter((m) => m.status === "upcoming");

  const monthShort = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(now);
  const weekdayShort = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(now);
  const dayNum = now.getUTCDate();

  return (
    <div className="space-y-6 pb-8">
      {/* Centered Time-of-Day Greeting */}
      <h1
        suppressHydrationWarning
        className="text-center text-[32px] font-semibold tracking-[-0.03em] text-[var(--app-label-primary)] pt-1"
      >
        {getGreeting()}, {firstName}.
      </h1>

      {/* Welcome to Loopsii Onboarding Card */}
      {!hideOnboarding && (
        <section className="relative rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 pr-11">
          <button
            onClick={dismissOnboarding}
            title="Hide onboarding"
            aria-label="Hide onboarding"
            className="absolute right-2.5 top-2.5 rounded-lg p-1 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)] transition"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="grid gap-4 lg:grid-cols-5">
            {/* Left Intro Column */}
            <div className="flex flex-col justify-between py-1 pr-2">
              <h2 className="text-[20px] font-semibold leading-tight tracking-[-0.02em] text-[var(--app-label-primary)]">
                Welcome to
                <br />
                Loopsii
              </h2>
              <div className="mt-6 flex items-center justify-between text-xs text-[var(--app-ink-subtle)]">
                <span>Let&apos;s get started</span>
                <span className="font-mono-code font-medium text-[var(--app-ink-muted)]">
                  {completedSteps}/4
                </span>
              </div>
            </div>

            {/* 4 Onboarding Action Cards */}
            <div className="flex flex-col justify-between rounded-xl border border-dashed border-[var(--app-border-strong)] p-4 min-h-[146px]">
              <div className="text-[13.5px] font-medium leading-snug text-[var(--app-label-primary)]">
                Connect Google Calendar
              </div>
              <div className="mt-6 flex items-center justify-between gap-2">
                <GlyphAsterisk className="h-7 w-7 text-[var(--app-ink-subtle)]/70" />
                <Link
                  href="/settings/calendars"
                  className="inline-flex h-[32px] items-center rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f] transition"
                >
                  {calendarConnected ? "Connected" : "Connect"}
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-dashed border-[var(--app-border-strong)] p-4 min-h-[146px]">
              <div className="text-[13.5px] font-medium leading-snug text-[var(--app-label-primary)]">
                Create your first client
              </div>
              <div className="mt-6 flex items-center justify-between gap-2">
                <GlyphArch className="h-7 w-9 text-[var(--app-ink-subtle)]/70" />
                <button
                  onClick={() => setQuickCreateModal("client")}
                  className="inline-flex h-[32px] items-center rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f] transition"
                >
                  Create
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-dashed border-[var(--app-border-strong)] p-4 min-h-[146px]">
              <div className="text-[13.5px] font-medium leading-snug text-[var(--app-label-primary)]">
                Create your first project
              </div>
              <div className="mt-6 flex items-center justify-between gap-2">
                <GlyphPulse className="h-7 w-10 text-[var(--app-ink-subtle)]/70" />
                <button
                  onClick={() => setQuickCreateModal("project")}
                  className="inline-flex h-[32px] items-center rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f] transition"
                >
                  Create
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-dashed border-[var(--app-border-strong)] p-4 min-h-[146px]">
              <div className="pr-5 text-[13.5px] font-medium leading-snug text-[var(--app-label-primary)]">
                Install Loopsii for Windows{" "}
                <span className="ml-1 inline-block rounded bg-[var(--app-surface-raised)] px-1.5 py-0.5 text-[10px] font-normal text-[var(--app-ink-subtle)]">
                  Beta
                </span>
              </div>
              <div className="mt-6 flex items-center justify-between gap-2">
                <GlyphCrescents className="h-7 w-9 text-[var(--app-ink-subtle)]/70" />
                <Link
                  href="/settings/apps"
                  className="inline-flex h-[32px] items-center rounded-full bg-[#dff760] px-4 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f] transition"
                >
                  Get
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Middle 3-Card Row */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Card 1: Time tracker (with stippled lime gradient) */}
        <section className="lg:col-span-3 relative overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 flex flex-col justify-between min-h-[210px] loopsii-stipple-lime">
          <div className="flex items-center justify-between gap-2 relative z-10">
            <span className="text-xs font-medium text-[var(--app-ink-subtle)]">
              Time tracker
            </span>
            <select
              value={selectedProjectId}
              onChange={(e) => {
                if (e.target.value === "__new__") {
                  setQuickCreateModal("project");
                  return;
                }
                setSelectedProjectId(e.target.value);
              }}
              aria-label="Project"
              className="max-w-[130px] rounded-lg bg-transparent text-xs font-medium text-[var(--app-ink-muted)] outline-none cursor-pointer"
            >
              <option value="" className="bg-[var(--app-surface)]">
                No project
              </option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-[var(--app-surface)]">
                  {p.name}
                </option>
              ))}
              <option value="__new__" className="bg-[var(--app-surface)]">
                + New project
              </option>
            </select>
          </div>

          <div className="relative z-10 pt-8">
            {state.activeTimer ? (
              <button
                onClick={stopTimer}
                className="flex items-center gap-2.5 group cursor-pointer"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dff760] text-[#1b1715]">
                  <Square className="h-3.5 w-3.5 fill-current" />
                </span>
                <span className="font-mono-code text-2xl font-semibold tracking-tight text-[var(--app-label-primary)]">
                  {formatDuration(elapsedSeconds)}
                </span>
              </button>
            ) : (
              <button
                onClick={() =>
                  startTimer({
                    projectId: selectedProjectId || state.projects[0]?.id || "",
                    description: "Focus session",
                  })
                }
                className="flex items-center gap-2.5 group cursor-pointer"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dff760] text-[#1b1715] group-hover:bg-[#c6e22f] transition">
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </span>
                <span className="text-[26px] font-semibold tracking-[-0.03em] text-[var(--app-label-primary)]">
                  Start
                </span>
              </button>
            )}
          </div>
        </section>

        {/* Card 2: Upcoming meetings */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 flex flex-col justify-between min-h-[210px]">
          <div className="text-xs font-medium text-[var(--app-ink-subtle)]">
            Upcoming meetings
          </div>

          <div className="mt-3 flex flex-1 items-stretch gap-4">
            <div className="flex flex-col justify-start pt-1 shrink-0 min-w-[76px]">
              <div className="flex items-start gap-1.5">
                <span
                  suppressHydrationWarning
                  className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-[var(--app-label-primary)]"
                >
                  {dayNum}
                </span>
                <div className="flex flex-col text-[11px] leading-tight text-[var(--app-ink-subtle)] pt-1">
                  <span suppressHydrationWarning>{monthShort}</span>
                  <span suppressHydrationWarning>{weekdayShort}</span>
                </div>
              </div>
            </div>

            {calendarConnected && upcomingMeetings.length > 0 ? (
              <div className="flex-1 space-y-2 overflow-y-auto">
                {upcomingMeetings.slice(0, 3).map((m) => (
                  <Link
                    key={m.id}
                    href={`/meetings/${m.id}`}
                    className="block rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2 hover:border-[#dff760]/60 transition"
                  >
                    <div className="truncate text-xs font-semibold text-[var(--app-label-primary)]">
                      {m.title}
                    </div>
                    <div className="text-[11px] text-[var(--app-ink-subtle)] line-clamp-1">
                      {m.brief || "Meeting brief ready"}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--app-border-strong)] p-4 text-center gap-2.5">
                <span className="flex h-7 w-12 items-center justify-center rounded-full bg-[var(--app-surface-raised)] text-[var(--app-ink-subtle)]">
                  <LoopGlyph className="h-3.5 w-6" />
                </span>
                <p className="max-w-[190px] text-[12px] leading-snug text-[var(--app-ink-subtle)]">
                  Connect your calendar to see upcoming calls
                </p>
                <Link
                  href="/settings/calendars"
                  className="inline-flex h-[30px] items-center rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-3.5 text-[11.5px] font-medium text-[var(--app-label-primary)] hover:bg-[var(--app-surface-hover)] transition"
                >
                  Connect calendar
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Card 3: Total this month + Dot Heatmap */}
        <section className="lg:col-span-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-4 flex flex-col justify-between min-h-[210px]">
          <div className="text-xs font-medium text-[var(--app-ink-subtle)]">
            Total this month
          </div>

          <div className="mt-3 flex flex-1 items-end justify-between gap-4">
            <div>
              <div className="text-[36px] font-semibold leading-none tracking-[-0.04em] text-[var(--app-label-primary)]">
                {activeDaysCount}
              </div>
              <div className="mt-1 text-xs text-[var(--app-ink-subtle)]">
                {activeDaysCount === 1 ? "activity" : "activities"}
              </div>
            </div>

            <div className="space-y-1.5" aria-label="Activity this month">
              <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-medium text-[var(--app-ink-subtle)]">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <span key={`${d}-${i}`}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthGrid.map((cell, i) => {
                  if (!cell.iso) {
                    return <span key={i} className="h-[18px] w-[18px]" />;
                  }
                  const secs = trackedByDay.get(cell.iso) ?? 0;
                  const hrs = Math.floor(secs / 3600);
                  const mins = Math.round((secs % 3600) / 60);
                  const label = secs
                    ? `${cell.iso}: ${hrs > 0 ? `${hrs}h ` : ""}${mins}m tracked`
                    : `${cell.iso}: No activity`;
                  const isToday = cell.iso === now.toISOString().slice(0, 10);
                  return (
                    <span
                      key={cell.iso}
                      title={label}
                      className="h-[18px] w-[18px] rounded-full transition"
                      style={{
                        background:
                          secs >= 7200
                            ? "var(--app-dot-active)"
                            : secs > 0
                            ? "rgba(214,214,214,0.55)"
                            : isToday
                            ? "transparent"
                            : "var(--app-dot-empty)",
                        border:
                          isToday && secs === 0
                            ? "1px dashed var(--app-border-strong)"
                            : undefined,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Section: Recent recordings */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--app-label-primary)]">
            Recent recordings
          </h2>
          {state.recordings.length > 0 && (
            <Link
              href="/recordings"
              className="text-xs font-medium text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
            >
              View all
            </Link>
          )}
        </div>

        {state.recordings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-12 px-4 text-center space-y-1.5">
            <div className="text-sm font-medium text-[var(--app-label-primary)]">
              No recent recordings
            </div>
            <p className="text-xs text-[var(--app-ink-subtle)]">
              Your screen and meeting recordings will appear here
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.recordings.slice(0, 6).map((rec) => {
              const proj = state.projects.find((p) => p.id === rec.projectId);
              return (
                <Link
                  key={rec.id}
                  href={`/recordings/${rec.id}`}
                  className="group rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] overflow-hidden hover:border-[var(--app-border-strong)] transition"
                >
                  <div className="h-24 bg-[#1a1a1a] flex items-center justify-center relative">
                    <Video className="h-6 w-6 text-[#dff760]" />
                    <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-0.5 font-mono-code text-[10.5px] text-white">
                      {formatDuration(rec.durationSeconds)}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-0.5">
                    <div className="text-xs font-semibold text-[var(--app-label-primary)] truncate group-hover:underline">
                      {rec.title}
                    </div>
                    <div className="text-[11px] text-[var(--app-ink-subtle)]">
                      {proj?.name ?? "Workspace"} · {rec.kind}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
