import { NextRequest, NextResponse } from "next/server";
import { summarizeTranscript } from "@/lib/ai";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, mutateWorkspaceState } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const meetingId = String(body?.meetingId ?? "");
  const state = await loadWorkspaceState(session.workspaceId);
  const meeting = state.meetings.find((m) => m.id === meetingId);
  const title = String(body?.title ?? meeting?.title ?? "Client Meeting");
  const transcript = String(body?.transcript ?? meeting?.transcript ?? "");

  const result = await summarizeTranscript(title, transcript, state);

  if (meeting) {
    await mutateWorkspaceState(session.workspaceId, (s) => {
      const idx = s.meetings.findIndex((m) => m.id === meetingId);
      if (idx !== -1) {
        s.meetings[idx] = {
          ...s.meetings[idx],
          transcript,
          summary: result.summary,
          actionItems: result.actionItems,
          status: "completed",
        };
      }
    });
  }

  return NextResponse.json(result);
}
