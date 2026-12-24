import { NextRequest, NextResponse } from "next/server";
import { getState, mutateState } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = getState().projects.find((p) => p.id === id || p.slug === id);
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const idx = s.projects.findIndex((p) => p.id === id || p.slug === id);
    if (idx === -1) return null;
    s.projects[idx] = { ...s.projects[idx], ...body, id: s.projects[idx].id };
    return s.projects[idx];
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  mutateState((s) => {
    const target = s.projects.find((p) => p.id === id || p.slug === id);
    if (!target) return;
    s.projects = s.projects.filter((p) => p.id !== target.id);
    s.tasks = s.tasks.filter((t) => t.projectId !== target.id);
  });
  return NextResponse.json({ ok: true });
}
