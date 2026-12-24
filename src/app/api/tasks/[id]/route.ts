import { NextRequest, NextResponse } from "next/server";
import { logActivity, mutateState } from "@/lib/store";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const idx = s.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const prev = s.tasks[idx];
    s.tasks[idx] = { ...prev, ...body, id };
    if (body?.status && body.status !== prev.status) {
      logActivity(s, {
        projectId: s.tasks[idx].projectId,
        verb: `moved task to ${String(body.status).replace("_", " ")}`,
        targetType: "task",
        targetTitle: s.tasks[idx].title,
        href: "/tasks",
      });
    }
    return s.tasks[idx];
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
    s.tasks = s.tasks.filter((t) => t.id !== id);
  });
  return NextResponse.json({ ok: true });
}
