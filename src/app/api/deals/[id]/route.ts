import { NextRequest, NextResponse } from "next/server";
import { logActivity, mutateState } from "@/lib/store";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const list = s.deals ?? [];
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const prev = list[idx];
    const next = { ...prev, ...body, id };
    list[idx] = next;
    if (body?.stage && body.stage !== prev.stage) {
      logActivity(s, {
        verb: `moved deal to ${body.stage}`,
        targetType: "deal",
        targetTitle: next.title,
        href: "/pipeline",
      });
    }
    return next;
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
    s.deals = (s.deals ?? []).filter((d) => d.id !== id);
  });
  return NextResponse.json({ ok: true });
}
