import { NextRequest, NextResponse } from "next/server";
import { askLoopsii } from "@/lib/ai";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const question = String(body?.question ?? "").trim();
  if (!question) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }
  const state = await loadWorkspaceState(session.workspaceId);
  const result = await askLoopsii(question, state);
  return NextResponse.json(result);
}
