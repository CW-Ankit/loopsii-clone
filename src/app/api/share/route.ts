import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { indexShareToken, loadWorkspaceState, mutateWorkspaceState, pushOutboxEmail } from "@/lib/store";
import { makeToken } from "@/lib/utils";
import type { ShareKind } from "@/lib/types";

const routeByKind: Record<ShareKind, (token: string) => string> = {
  portal: (t) => `/shared/${t}`,
  project: (t) => `/shared/${t}`,
  document: (t) => `/preview/${t}`,
  preview: (t) => `/preview/${t}`,
  sign: (t) => `/sign/${t}`,
  notes: (t) => `/notes/${t}`,
  watch: (t) => `/watch/${t}`,
  confirm: (t) => `/confirm/${t}`,
  invite: (t) => `/invite/${t}`,
};

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = await loadWorkspaceState(session.workspaceId);
  return NextResponse.json(s.shareTokens);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const kind = (body?.kind ?? "project") as ShareKind;
  const targetId = String(body?.targetId ?? "");
  const label = String(body?.label ?? `Shared ${kind}`);
  const toEmail = String(body?.toEmail ?? "").trim();

  const { result: created } = await mutateWorkspaceState(session.workspaceId, (s) => {
    const token = makeToken(kind);
    const st = {
      id: makeToken("st"),
      token,
      kind,
      targetId,
      label,
      createdAt: new Date().toISOString(),
    };
    s.shareTokens.unshift(st);
    const url = routeByKind[kind]?.(token) ?? `/shared/${token}`;
    if (toEmail) {
      pushOutboxEmail(s, {
        toEmail,
        subject: `Shared with you: ${label}`,
        body: `Open your link below to view "${label}" directly inside Loopsii.`,
        actionUrl: url,
      });
    }
    return { shareToken: st, url };
  });

  await indexShareToken({
    workspaceId: session.workspaceId,
    token: created.shareToken.token,
    kind,
    targetId,
    label,
  });

  return NextResponse.json(created, { status: 201 });
}
