import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { indexShareToken, mutateWorkspaceState, pushOutboxEmail } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const email = String(body?.email ?? "").trim();
  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }
  const kind = body?.kind === "portal" ? "portal" : "enter";
  const token = makeToken(kind);
  const actionUrl = kind === "portal" ? `/portal` : `/enter/${token}`;

  const { result: mail, state } = await mutateWorkspaceState(session.workspaceId, (s) => {
    s.shareTokens.unshift({
      id: makeToken("st"),
      token,
      kind: kind === "portal" ? "portal" : "invite",
      targetId: s.projects[0]?.id ?? "demo",
      label: `Magic sign-in link for ${email}`,
      createdAt: new Date().toISOString(),
    });
    return pushOutboxEmail(s, {
      toEmail: email,
      subject:
        kind === "portal"
          ? "Your Loopsii Client Portal access link"
          : "Your Loopsii magic sign-in link",
      body: `Click the link below to open Loopsii directly (prototype mode — no real email sent, copy from in-app Outbox).`,
      actionUrl,
    });
  });

  await indexShareToken({
    workspaceId: session.workspaceId,
    token,
    kind: kind === "portal" ? "portal" : "invite",
    targetId: state.projects[0]?.id ?? "demo",
    label: `Magic sign-in link for ${email}`,
  });

  return NextResponse.json({ ok: true, token, actionUrl, mail });
}
