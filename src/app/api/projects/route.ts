import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState } from "@/lib/store";
import { makeToken, slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(s.projects);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const name = String(body?.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  }
  const { result: project } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const baseSlug = slugify(name) || makeToken("proj");
    const slugExists = s.projects.some((p) => p.slug === baseSlug);
    const slug = slugExists ? `${baseSlug}-${Math.floor(Math.random() * 90 + 10)}` : baseSlug;
    const now = new Date();
    const due = new Date(now.getTime() + 30 * 86_400_000).toISOString().slice(0, 10);
    const item = {
      id: makeToken("proj"),
      clientId: body?.clientId || null,
      name,
      slug,
      description: String(body?.description ?? ""),
      status: (body?.status ?? "active") as
        | "planning"
        | "active"
        | "review"
        | "completed"
        | "archived",
      color: String(body?.color ?? "#dff760"),
      billingType: (body?.billingType ?? "hourly") as "hourly" | "fixed" | "retainer",
      budgetCents: Number(body?.budgetCents ?? 500000),
      hourlyRateCents: Number(body?.hourlyRateCents ?? s.workspace.defaultHourlyRateCents),
      startDate: String(body?.startDate ?? now.toISOString().slice(0, 10)),
      dueDate: String(body?.dueDate ?? due),
      portalEnabled: true,
      createdAt: now.toISOString(),
    };
    s.projects.unshift(item);
    s.phases.push({
      id: makeToken("ph"),
      projectId: item.id,
      name: "Kickoff & Discovery",
      startDate: item.startDate,
      endDate: item.dueDate,
      color: item.color,
      position: 0,
      status: "in_progress",
    });
    logActivity(s, {
      projectId: item.id,
      verb: "created project",
      targetType: "project",
      targetTitle: item.name,
      href: `/projects/${item.slug}`,
    });
    return item;
  });
  return NextResponse.json(project, { status: 201 });
}
