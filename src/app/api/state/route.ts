import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, resetWorkspaceState } from "@/lib/store";

export async function GET() {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const state = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(state);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  if (body?.action === "reset") {
    const fresh = await resetWorkspaceState(session.workspaceId, session);
    return NextResponse.json(fresh);
  }
  return NextResponse.json(await loadWorkspaceState(session.workspaceId));
}
