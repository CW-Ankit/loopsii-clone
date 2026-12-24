import { NextRequest, NextResponse } from "next/server";
import { getState, mutateState } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const m = getState().meetings.find((x) => x.id === id);
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(m);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const idx = s.meetings.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    s.meetings[idx] = { ...s.meetings[idx], ...body, id };
    return s.meetings[idx];
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}
