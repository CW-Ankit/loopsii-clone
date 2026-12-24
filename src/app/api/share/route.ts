import { NextRequest, NextResponse } from "next/server";
import { getState, mutateState, pushOutboxEmail } from "@/lib/store";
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
  return NextResponse.json(getState().shareTokens);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const kind = (body?.kind ?? "project") as ShareKind;
  const targetId = String(body?.targetId ?? "");
  const label = String(body?.label ?? `Shared ${kind}`);
  const toEmail = String(body?.toEmail ?? "").trim();

  const created = mutateState((s) => {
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

  return NextResponse.json(created, { status: 201 });
}
