import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  deleteAllUserSessions,
  deleteDbSession,
  getSession,
  SESSION_COOKIE,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const jar = await cookies();
  const rawToken = jar.get(SESSION_COOKIE)?.value;

  if (body?.everywhere) {
    const session = await getSession();
    if (session) {
      await deleteAllUserSessions(session.userId);
    }
  } else {
    await deleteDbSession(rawToken);
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
