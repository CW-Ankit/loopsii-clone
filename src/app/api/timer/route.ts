import { NextRequest, NextResponse } from "next/server";
import { getState, logActivity, mutateState, saveStateToNeon } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET() {
  return NextResponse.json({ activeTimer: getState().activeTimer });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const action = String(body?.action ?? "start");

  if (action === "stop") {
    const result = mutateState((s) => {
      if (!s.activeTimer) return { activeTimer: null, entry: null };
      const started = new Date(s.activeTimer.startedAt);
      const ended = new Date();
      const durationSeconds = Math.max(
        60,
        Math.floor((ended.getTime() - started.getTime()) / 1000)
      );
      const project = s.projects.find((p) => p.id === s.activeTimer!.projectId);
      const entry = {
        id: makeToken("te"),
        projectId: s.activeTimer.projectId,
        taskId: s.activeTimer.taskId,
        description: s.activeTimer.description || "Logged focus session",
        startedAt: started.toISOString(),
        endedAt: ended.toISOString(),
        durationSeconds,
        billable: true,
        invoicedId: null,
        hourlyRateCents:
          project?.hourlyRateCents ?? s.workspace.defaultHourlyRateCents,
        createdAt: ended.toISOString(),
      };
      s.timeEntries.unshift(entry);
      s.activeTimer = null;
      logActivity(s, {
        projectId: entry.projectId,
        verb: "stopped timer & logged time",
        targetType: "time",
        targetTitle: entry.description,
        href: "/activity",
      });
      return { activeTimer: null, entry };
    });
    await saveStateToNeon(getState());
    return NextResponse.json(result);
  }

  if (action === "discard") {
    mutateState((s) => {
      s.activeTimer = null;
    });
    await saveStateToNeon(getState());
    return NextResponse.json({ activeTimer: null });
  }

  // start
  const timer = mutateState((s) => {
    const projectId = String(body?.projectId ?? s.projects[0]?.id ?? "");
    const active = {
      projectId,
      taskId: body?.taskId || null,
      description: String(body?.description ?? "Working session"),
      startedAt: new Date().toISOString(),
    };
    s.activeTimer = active;
    return active;
  });
  await saveStateToNeon(getState());
  return NextResponse.json({ activeTimer: timer });
}
