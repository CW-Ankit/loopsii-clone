import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const projectId = req.nextUrl.searchParams.get("projectId");
  const s = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(
    projectId ? s.tasks.filter((t) => t.projectId === projectId) : s.tasks
  );
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const title = String(body?.title ?? "").trim();
  const projectId = String(body?.projectId ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "Task title is required" }, { status: 400 });
  }
  const { result: task } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const resolvedProjectId = projectId || s.projects[0]?.id || "";
    const item = {
      id: makeToken("task"),
      projectId: resolvedProjectId,
      phaseId: body?.phaseId || null,
      title,
      description: String(body?.description ?? ""),
      status: (body?.status ?? "todo") as
        | "backlog"
        | "todo"
        | "in_progress"
        | "review"
        | "done",
      priority: (body?.priority ?? "medium") as "low" | "medium" | "high" | "urgent",
      startDate: String(body?.startDate ?? ""),
      dueDate: String(body?.dueDate ?? ""),
      scope: String(body?.scope ?? ""),
      extraPriceCents: body?.extraPriceCents ? Number(body.extraPriceCents) : undefined,
      estimatedMinutes: Number(body?.estimatedMinutes ?? 60),
      isChangeRequest: Boolean(body?.isChangeRequest),
      clientVisible: body?.clientVisible !== false,
      position: s.tasks.length,
      createdAt: new Date().toISOString(),
    };
    s.tasks.unshift(item);
    const proj = s.projects.find((p) => p.id === resolvedProjectId);
    logActivity(s, {
      projectId: resolvedProjectId || null,
      verb: item.isChangeRequest ? "logged change request" : "created task",
      targetType: "task",
      targetTitle: item.title,
      href: proj ? `/projects/${proj.slug}/tasks` : "/tasks",
    });
    return item;
  });
  return NextResponse.json(task, { status: 201 });
}
