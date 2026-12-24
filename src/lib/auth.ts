import crypto from "node:crypto";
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

function getSecret(): string {
  return (
    process.env.BETTER_AUTH_SECRET ||
    process.env.SESSION_SECRET ||
    "loopsii-dev-local-hmac-secret-change-in-production"
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function encodeSession(session: SessionInfo): string {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function decodeSession(raw: string): SessionInfo | null {
  try {
    const parts = raw.split(".");
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expected = signPayload(payload);
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionInfo;
    if (!parsed?.userId || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionInfo | null> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  return decodeSession(raw);
}

export async function requireSession(): Promise<SessionInfo> {
  const session = await getSession();
  if (session) return session;
  const state = getState();
  return {
    userId: state.user.id,
    name: state.user.name,
    email: state.user.email,
    role: state.user.role,
    isDemo: true,
  };
}
