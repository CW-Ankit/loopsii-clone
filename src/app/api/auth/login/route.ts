import { NextRequest, NextResponse } from "next/server";
import { encodeSession, SESSION_COOKIE } from "@/lib/auth";
import { getState, mutateState } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = String(body?.email ?? "").trim();
  const mode = String(body?.mode ?? "login");
  const role = body?.role === "client" ? "client" : "freelancer";

  const state = getState();
  const userName =
    mode === "demo"
      ? state.user.name
      : String(body?.name ?? (email ? email.split("@")[0] : state.user.name));
  const userEmail = mode === "demo" ? state.user.email : email || state.user.email;

  if (mode !== "demo" && email) {
    mutateState((s) => {
      if (role === "freelancer") {
        s.user.email = userEmail;
        if (body?.name) s.user.name = userName;
      }
    });
  }

  const session = {
    userId: mode === "demo" ? state.user.id : `user_${Buffer.from(userEmail).toString("hex").slice(0, 10)}`,
    name: userName,
    email: userEmail,
    role,
    isDemo: mode === "demo",
  } as const;

  const res = NextResponse.json({ ok: true, session });
  res.cookies.set(SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
