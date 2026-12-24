import { NextRequest, NextResponse } from "next/server";
import { logActivity, mutateState } from "@/lib/store";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const idx = s.deliverables.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const prev = s.deliverables[idx];
    s.deliverables[idx] = { ...prev, ...body, id };
    if (body?.status && body.status !== prev.status) {
      logActivity(s, {
        projectId: prev.projectId,
        actorName: String(body?.actorName ?? "Client"),
        verb:
          body.status === "approved"
            ? "approved deliverable"
            : "requested changes on",
        targetType: "deliverable",
        targetTitle: prev.title,
      });
    }
    return s.deliverables[idx];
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
    s.deliverables = s.deliverables.filter((d) => d.id !== id);
  });
  return NextResponse.json({ ok: true });
}
