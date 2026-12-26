import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, mutateWorkspaceState } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const s = await loadWorkspaceState(session.workspaceId);
  const r = s.recordings.find((x) => x.id === id);
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(r);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { result: updated } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const idx = s.recordings.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    s.recordings[idx] = { ...s.recordings[idx], ...body, id };
    return s.recordings[idx];
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await mutateWorkspaceState(session.workspaceId, (s) => {
    s.recordings = s.recordings.filter((x) => x.id !== id);
  });
  return NextResponse.json({ ok: true });
}
