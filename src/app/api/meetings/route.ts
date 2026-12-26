import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(s.meetings);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { result: item } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const m = {
      id: makeToken("mtg"),
      clientId: body?.clientId || null,
      projectId: body?.projectId || null,
      title: String(body?.title ?? "Client Sync"),
      scheduledAt: String(body?.scheduledAt ?? new Date().toISOString()),
      durationMinutes: Number(body?.durationMinutes ?? 30),
      attendees: Array.isArray(body?.attendees) ? body.attendees : [s.user.name],
      summary: String(body?.summary ?? ""),
      transcript: String(body?.transcript ?? ""),
      actionItems: Array.isArray(body?.actionItems) ? body.actionItems : [],
      brief: String(body?.brief ?? ""),
      chatNotes: String(body?.chatNotes ?? ""),
      status: (body?.status ?? "upcoming") as "upcoming" | "completed",
      createdAt: new Date().toISOString(),
    };
    s.meetings.unshift(m);
    logActivity(s, {
      projectId: m.projectId,
      verb: "scheduled meeting",
      targetType: "meeting",
      targetTitle: m.title,
      href: `/meetings/${m.id}`,
    });
    return m;
  });
  return NextResponse.json(item, { status: 201 });
}
