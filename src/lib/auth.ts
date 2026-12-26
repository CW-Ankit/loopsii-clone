import crypto from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { accounts, apiKeys, sessions, users, workspaces } from "@/db/schema";

export const SESSION_COOKIE = "loopsii_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export interface SessionInfo {
  userId: string;
  workspaceId: string;
  name: string;
  email: string;
  role: "freelancer" | "client";
  isDemo: boolean;
}

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hex] = parts;
  if (!salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}

/** In-memory offline fallback session map ONLY when DATABASE_URL is absent */
const globalFallback = globalThis as unknown as {
  __loopsiiOfflineSessions?: Map<string, SessionInfo>;
};
function offlineSessions(): Map<string, SessionInfo> {
  if (!globalFallback.__loopsiiOfflineSessions) {
    globalFallback.__loopsiiOfflineSessions = new Map();
  }
  return globalFallback.__loopsiiOfflineSessions;
}

export async function createDbSession(
  info: SessionInfo,
  meta?: { userAgent?: string | null; ipAddress?: string | null }
): Promise<string> {
  const rawToken = generateSessionToken();
  const tokenHash = sha256(rawToken);

  if (!hasDatabaseUrl) {
    offlineSessions().set(tokenHash, info);
    return rawToken;
  }

  const db = getDb();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(sessions).values({
    id: `sess_${crypto.randomBytes(12).toString("hex")}`,
    userId: info.userId,
    token: tokenHash,
    expiresAt,
    ipAddress: meta?.ipAddress ?? null,
    userAgent: meta?.userAgent ?? null,
  });
  return rawToken;
}

export async function deleteDbSession(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const tokenHash = sha256(rawToken);
  if (!hasDatabaseUrl) {
    offlineSessions().delete(tokenHash);
    return;
  }
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.token, tokenHash));
}

export async function deleteAllUserSessions(userId: string): Promise<void> {
  if (!hasDatabaseUrl) {
    for (const [k, v] of offlineSessions().entries()) {
      if (v.userId === userId) offlineSessions().delete(k);
    }
    return;
  }
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export async function getSessionFromToken(rawToken: string | undefined): Promise<SessionInfo | null> {
  if (!rawToken) return null;
  const tokenHash = sha256(rawToken);

  if (!hasDatabaseUrl) {
    return offlineSessions().get(tokenHash) ?? null;
  }

  try {
    const db = getDb();
    const rows = await db
      .select({
        userId: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        expiresAt: sessions.expiresAt,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.token, tokenHash), gt(sessions.expiresAt, new Date())))
      .limit(1);

    const row = rows[0];
    if (!row) return null;

    const wsRows = await db
      .select({ id: workspaces.id })
      .from(workspaces)
      .where(eq(workspaces.ownerId, row.userId))
      .limit(1);

    const workspaceId = wsRows[0]?.id ?? `ws_${row.userId}`;
    return {
      userId: row.userId,
      workspaceId,
      name: row.name,
      email: row.email,
      role: row.role === "client" ? "client" : "freelancer",
      isDemo: row.email.endsWith("@demo.loopsii.local"),
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionInfo | null> {
  const jar = await cookies();
  return getSessionFromToken(jar.get(SESSION_COOKIE)?.value);
}

/** Strict API auth helper — NEVER silently falls back to a demo user */
export async function requireApiSession(): Promise<SessionInfo | null> {
  return getSession();
}

/** Verify MCP request via either real session cookie OR Bearer lps_live_... API key */
export async function verifyMcpAuth(req: Request): Promise<SessionInfo | null> {
  const authHeader = req.headers.get("authorization") ?? "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const rawKey = authHeader.slice(7).trim();
    if (!rawKey) return null;
    if (!hasDatabaseUrl) return null;

    const keyHash = sha256(rawKey);
    const db = getDb();
    const rows = await db
      .select({
        keyId: apiKeys.id,
        workspaceId: apiKeys.workspaceId,
        ownerId: workspaces.ownerId,
      })
      .from(apiKeys)
      .innerJoin(workspaces, eq(apiKeys.workspaceId, workspaces.id))
      .where(eq(apiKeys.keyHash, keyHash))
      .limit(1);

    const match = rows[0];
    if (!match) return null;

    await db
      .update(apiKeys)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiKeys.id, match.keyId))
      .catch(() => {});

    const userRows = await db
      .select({ name: users.name, email: users.email, role: users.role })
      .from(users)
      .where(eq(users.id, match.ownerId))
      .limit(1);

    const u = userRows[0];
    return {
      userId: match.ownerId,
      workspaceId: match.workspaceId,
      name: u?.name ?? "API Key",
      email: u?.email ?? "",
      role: u?.role === "client" ? "client" : "freelancer",
      isDemo: Boolean(u?.email.endsWith("@demo.loopsii.local")),
    };
  }

  return getSession();
}

export async function findUserByEmail(email: string) {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, normalized))
    .limit(1);
  return rows[0] ?? null;
}

export async function findCredentialAccount(userId: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.providerId, "credential")))
    .limit(1);
  return rows[0] ?? null;
}
