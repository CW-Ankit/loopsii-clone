import { cookies } from "next/headers";
import { getState } from "./store";

export const SESSION_COOKIE = "loopsii_session";

export interface SessionInfo {
  userId: string;
  name: string;
  email: string;
  role: "freelancer" | "client";
  isDemo: boolean;
}

export async function getSession(): Promise<SessionInfo | null> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as SessionInfo;
    if (!parsed?.userId || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<SessionInfo> {
  const session = await getSession();
  if (session) return session;
  // For seamless prototype exploration when hitting routes directly, fallback to demo session
  const state = getState();
  return {
    userId: state.user.id,
    name: state.user.name,
    email: state.user.email,
    role: state.user.role,
    isDemo: true,
  };
}

export function encodeSession(session: SessionInfo): string {
  return Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
}
