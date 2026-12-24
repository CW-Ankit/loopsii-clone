import { NextRequest, NextResponse } from "next/server";
import { getState, logActivity, mutateState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("projectId");
  const list = getState().deliverables;
  return NextResponse.json(projectId ? list.filter((d) => d.projectId === projectId) : list);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const title = String(body?.title ?? "").trim();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  const item = mutateState((s) => {
    const d = {
      id: makeToken("del"),
      projectId: String(body?.projectId ?? s.projects[0]?.id ?? ""),
      title,
      description: String(body?.description ?? ""),
      url: String(body?.url ?? ""),
      fileName: String(body?.fileName ?? ""),
      status: "pending" as const,
      feedback: "",
      clientVisible: body?.clientVisible !== false,
      createdAt: new Date().toISOString(),
    };
    s.deliverables.unshift(d);
    logActivity(s, {
      projectId: d.projectId,
      verb: "uploaded deliverable",
      targetType: "deliverable",
      targetTitle: d.title,
    });
    return d;
  });
  return NextResponse.json(item, { status: 201 });
}
