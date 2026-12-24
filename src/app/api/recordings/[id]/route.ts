import { NextRequest, NextResponse } from "next/server";
import { getState, mutateState } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const r = getState().recordings.find((x) => x.id === id);
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(r);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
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
  const { id } = await params;
  mutateState((s) => {
    s.recordings = s.recordings.filter((x) => x.id !== id);
  });
  return NextResponse.json({ ok: true });
}
