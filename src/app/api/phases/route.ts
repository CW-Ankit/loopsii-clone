import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { mutateWorkspaceState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { result: item } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const today = new Date().toISOString().slice(0, 10);
    const later = new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10);
    const phase = {
      id: makeToken("ph"),
      projectId: String(body?.projectId ?? s.projects[0]?.id ?? ""),
      name: String(body?.name ?? "New Phase"),
      startDate: String(body?.startDate ?? today),
      endDate: String(body?.endDate ?? later),
      color: String(body?.color ?? "#bce6fa"),
      position: s.phases.length,
      status: (body?.status ?? "planned") as "planned" | "in_progress" | "done",
    };
    s.phases.push(phase);
    return phase;
  });
  return NextResponse.json(item, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = String(body?.id ?? "");
  const { result: updated } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const idx = s.phases.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    s.phases[idx] = { ...s.phases[idx], ...body, id };
    return s.phases[idx];
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}
