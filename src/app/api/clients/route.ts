import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(s.clients);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const name = String(body?.name ?? "").trim();
  const company = String(body?.company ?? name).trim();
  if (!name) {
    return NextResponse.json({ error: "Client name is required" }, { status: 400 });
  }
  const { result: client } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const item = {
      id: makeToken("cli"),
      name,
      company,
      email: String(body?.email ?? ""),
      phone: String(body?.phone ?? ""),
      website: String(body?.website ?? ""),
      status: (body?.status ?? "active") as "lead" | "active" | "paused" | "archived",
      color: String(body?.color ?? "#dff760"),
      notes: String(body?.notes ?? ""),
      hourlyRateCents: Number(body?.hourlyRateCents ?? s.workspace.defaultHourlyRateCents),
      createdAt: new Date().toISOString(),
    };
    s.clients.unshift(item);
    logActivity(s, {
      verb: "added client",
      targetType: "client",
      targetTitle: `${item.name} (${item.company})`,
      href: `/clients/${item.id}`,
    });
    return item;
  });
  return NextResponse.json(client, { status: 201 });
}
