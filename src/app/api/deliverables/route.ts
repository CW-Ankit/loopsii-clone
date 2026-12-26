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
    projectId ? s.deliverables.filter((d) => d.projectId === projectId) : s.deliverables
  );
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const title = String(body?.title ?? "").trim();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  const { result: item } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const d = {
      id: makeToken("del"),
      projectId: String(body?.projectId ?? s.projects[0]?.id ?? ""),
      title,
      description: String(body?.description ?? ""),
      url: String(body?.url ?? ""),
      fileName: String(body?.fileName ?? ""),
      status: "pending" as const,
      feedback: "",
      clientVisible: body?.clientVisible !== false,
      createdAt: new Date().toISOString(),
    };
    s.deliverables.unshift(d);
    logActivity(s, {
      projectId: d.projectId,
      verb: "uploaded deliverable",
      targetType: "deliverable",
      targetTitle: d.title,
    });
    return d;
  });
  return NextResponse.json(item, { status: 201 });
}
