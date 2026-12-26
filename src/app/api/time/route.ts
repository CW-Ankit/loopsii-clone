import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const state = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(state.timeEntries);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const minutes = Math.max(1, Number(body?.minutes ?? 60));
  const { result: entry } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const projectId = String(body?.projectId ?? s.projects[0]?.id ?? "");
    const proj = s.projects.find((p) => p.id === projectId);
    const ended = new Date();
    const started = new Date(ended.getTime() - minutes * 60_000);
    const item = {
      id: makeToken("te"),
      projectId,
      taskId: body?.taskId || null,
      description: String(body?.description ?? "Manual time entry"),
      startedAt: started.toISOString(),
      endedAt: ended.toISOString(),
      durationSeconds: minutes * 60,
      billable: body?.billable !== false,
      invoicedId: null,
      hourlyRateCents: proj?.hourlyRateCents ?? s.workspace.defaultHourlyRateCents,
      createdAt: ended.toISOString(),
    };
    s.timeEntries.unshift(item);
    logActivity(s, {
      projectId,
      verb: `logged ${minutes}m`,
      targetType: "time",
      targetTitle: item.description,
      href: "/activity",
    });
    return item;
  });
  return NextResponse.json(entry, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await mutateWorkspaceState(session.workspaceId, (s) => {
    s.timeEntries = s.timeEntries.filter((e) => e.id !== id);
  });
  return NextResponse.json({ ok: true });
}
