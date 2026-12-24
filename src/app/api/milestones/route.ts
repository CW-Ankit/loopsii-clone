import { NextRequest, NextResponse } from "next/server";
import { mutateState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const item = mutateState((s) => {
    const ms = {
      id: makeToken("ms"),
      projectId: String(body?.projectId ?? s.projects[0]?.id ?? ""),
      phaseId: body?.phaseId || null,
      title: String(body?.title ?? "Milestone"),
      dueDate: String(body?.dueDate ?? new Date().toISOString().slice(0, 10)),
      completed: Boolean(body?.completed),
    };
    s.milestones.push(ms);
    return ms;
  });
  return NextResponse.json(item, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const id = String(body?.id ?? "");
  const updated = mutateState((s) => {
    const idx = s.milestones.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    s.milestones[idx] = { ...s.milestones[idx], ...body, id };
    return s.milestones[idx];
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}
