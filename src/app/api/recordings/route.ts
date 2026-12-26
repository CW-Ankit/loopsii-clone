import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(s.recordings);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { result: item } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const r = {
      id: makeToken("rec"),
      projectId: body?.projectId || null,
      meetingId: body?.meetingId || null,
      title: String(body?.title ?? "Screen Walkthrough"),
      kind: (body?.kind ?? "screen") as "screen" | "call" | "audio",
      mediaUrl: String(body?.mediaUrl ?? ""),
      durationSeconds: Number(body?.durationSeconds ?? 0),
      transcript: String(body?.transcript ?? ""),
      summary: String(body?.summary ?? ""),
      clientVisible: Boolean(body?.clientVisible),
      createdAt: new Date().toISOString(),
    };
    s.recordings.unshift(r);
    logActivity(s, {
      projectId: r.projectId,
      verb: "saved recording",
      targetType: "recording",
      targetTitle: r.title,
      href: `/recordings/${r.id}`,
    });
    return r;
  });
  return NextResponse.json(item, { status: 201 });
}
