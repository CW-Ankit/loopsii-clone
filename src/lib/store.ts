import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { apiKeys, appState, shareTokens, users, workspaces } from "@/db/schema";
import { sha256 } from "./auth";
import type { LoopsiiState, ShareKind } from "./types";
import { createSeedState } from "./seed-data";
import { makeToken, slugify } from "./utils";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "loopsii-state.json");

function safeFileForWorkspace(workspaceId: string): string {
  const safe = workspaceId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(DATA_DIR, safe === "default" ? "loopsii-state.json" : `ws-${safe}.json`);
}

function readFromDisk(workspaceId: string): LoopsiiState | null {
  try {
    const file = safeFileForWorkspace(workspaceId);
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, "utf8")) as LoopsiiState;
  } catch {
    return null;
  }
}

function writeToDisk(workspaceId: string, state: LoopsiiState): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(safeFileForWorkspace(workspaceId), JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Read-only serverless runtime (Netlify Functions)
  }
}

/** Build a clean, isolated seed state tailored to a specific user & workspace */
export function buildInitialWorkspaceState(opts: {
  userId: string;
  workspaceId: string;
  name: string;
  email: string;
  role?: "freelancer" | "client";
  workspaceName?: string;
}): LoopsiiState {
  const seed = createSeedState();
  const baseSlug = slugify(opts.name) || "workspace";
  return {
    ...seed,
    user: {
      id: opts.userId,
      name: opts.name,
      email: opts.email,
      role: opts.role ?? "freelancer",
    },
    workspace: {
      ...seed.workspace,
      id: opts.workspaceId,
      ownerId: opts.userId,
      name: opts.workspaceName ?? `${opts.name.split(" ")[0]}'s Studio`,
      slug: `${baseSlug}-${opts.workspaceId.slice(-5)}`.toLowerCase(),
      businessEmail: opts.email,
      businessName: opts.workspaceName ?? `${opts.name.split(" ")[0]}'s Studio`,
    },
    apiKeys: [],
    pendingConfirmations: [],
  };
}

/** Ensure user + workspace + isolated app_state row exist in Neon Postgres */
export async function ensureUserWorkspace(opts: {
  userId: string;
  name: string;
  email: string;
  role?: "freelancer" | "client";
  workspaceName?: string;
}): Promise<{ workspaceId: string; state: LoopsiiState }> {
  const workspaceId = `ws_${opts.userId}`;
  if (!hasDatabaseUrl) {
    const existing = readFromDisk(workspaceId);
    if (existing) return { workspaceId, state: existing };
    const created = buildInitialWorkspaceState({ ...opts, workspaceId });
    writeToDisk(workspaceId, created);
    return { workspaceId, state: created };
  }

  const db = getDb();
  const existingWs = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.ownerId, opts.userId))
    .limit(1);

  const resolvedWsId = existingWs[0]?.id ?? workspaceId;

  if (!existingWs[0]) {
    const slug = `${slugify(opts.name) || "studio"}-${crypto.randomBytes(3).toString("hex")}`;
    await db
      .insert(workspaces)
      .values({
        id: resolvedWsId,
        name: opts.workspaceName ?? `${opts.name.split(" ")[0]}'s Studio`,
        slug,
        ownerId: opts.userId,
        businessName: opts.workspaceName ?? `${opts.name.split(" ")[0]}'s Studio`,
        businessEmail: opts.email,
        defaultCurrency: "USD",
        defaultHourlyRateCents: 12000,
        monthlyIncomeGoalCents: 1200000,
        plan: "trial",
      })
      .onConflictDoNothing();
  }

  const existingState = await db
    .select({ data: appState.data })
    .from(appState)
    .where(eq(appState.id, resolvedWsId))
    .limit(1);

  if (existingState[0]?.data) {
    return { workspaceId: resolvedWsId, state: existingState[0].data as LoopsiiState };
  }

  const seed = buildInitialWorkspaceState({ ...opts, workspaceId: resolvedWsId });
  await db
    .insert(appState)
    .values({ id: resolvedWsId, data: seed, updatedAt: new Date() })
    .onConflictDoNothing();
  return { workspaceId: resolvedWsId, state: seed };
}

/** Load fresh isolated workspace state from Neon Postgres (no stale global cache!) */
export async function loadWorkspaceState(workspaceId: string): Promise<LoopsiiState> {
  if (!hasDatabaseUrl) {
    const disk = readFromDisk(workspaceId);
    if (disk) return disk;
    const seed = createSeedState();
    writeToDisk(workspaceId, seed);
    return seed;
  }

  const db = getDb();
  const rows = await db
    .select({ data: appState.data })
    .from(appState)
    .where(eq(appState.id, workspaceId))
    .limit(1);

  if (rows[0]?.data) {
    return rows[0].data as LoopsiiState;
  }

  // Fallback for legacy "default" row or unseeded workspace
  const seed = createSeedState();
  seed.workspace.id = workspaceId;
  await db
    .insert(appState)
    .values({ id: workspaceId, data: seed, updatedAt: new Date() })
    .onConflictDoNothing();
  return seed;
}

/** Save full isolated workspace state directly to Neon Postgres (AWAITED — zero lost writes!) */
export async function saveWorkspaceState(workspaceId: string, state: LoopsiiState): Promise<void> {
  if (!hasDatabaseUrl) {
    writeToDisk(workspaceId, state);
    return;
  }
  const db = getDb();
  await db
    .insert(appState)
    .values({ id: workspaceId, data: state, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: appState.id,
      set: { data: state, updatedAt: new Date() },
    });
}

/** Atomic-style load → mutate → awaited save against Neon Postgres */
export async function mutateWorkspaceState<T>(
  workspaceId: string,
  fn: (state: LoopsiiState) => T | Promise<T>
): Promise<{ result: T; state: LoopsiiState }> {
  const state = await loadWorkspaceState(workspaceId);
  const result = await fn(state);
  await saveWorkspaceState(workspaceId, state);
  return { result, state };
}

/** Reset ONLY the caller's own workspace */
export async function resetWorkspaceState(
  workspaceId: string,
  user: { userId: string; name: string; email: string; role: "freelancer" | "client" }
): Promise<LoopsiiState> {
  const fresh = buildInitialWorkspaceState({
    userId: user.userId,
    workspaceId,
    name: user.name,
    email: user.email,
    role: user.role,
  });
  await saveWorkspaceState(workspaceId, fresh);
  return fresh;
}

/** Index a share/confirm token in Neon Postgres so public token URLs resolve cleanly to its owning workspace */
export async function indexShareToken(opts: {
  workspaceId: string;
  token: string;
  kind: ShareKind;
  targetId: string;
  label: string;
}): Promise<void> {
  if (!hasDatabaseUrl) return;
  try {
    const db = getDb();
    await db
      .insert(shareTokens)
      .values({
        id: makeToken("st"),
        workspaceId: opts.workspaceId,
        token: opts.token,
        kind: opts.kind,
        targetId: opts.targetId,
        label: opts.label,
      })
      .onConflictDoNothing();
  } catch {
    // Non-fatal if FK workspace row isn't present in legacy mode
  }
}

export async function resolveWorkspaceByShareToken(
  token: string
): Promise<{ workspaceId: string; targetId: string; kind: string } | null> {
  if (!hasDatabaseUrl) {
    return { workspaceId: "default", targetId: "", kind: "unknown" };
  }
  const db = getDb();
  const rows = await db
    .select({
      workspaceId: shareTokens.workspaceId,
      targetId: shareTokens.targetId,
      kind: shareTokens.kind,
    })
    .from(shareTokens)
    .where(eq(shareTokens.token, token))
    .limit(1);
  return rows[0] ?? null;
}

/** Store real SHA-256 hashed API key in Neon `api_keys` table for `/api/mcp` Bearer verification */
export async function registerApiKeyDb(
  workspaceId: string,
  name: string,
  rawKey: string
): Promise<{ id: string; prefix: string }> {
  const id = makeToken("key");
  const prefix = `${rawKey.slice(0, 14)}...${rawKey.slice(-4)}`;
  if (!hasDatabaseUrl) return { id, prefix };
  const db = getDb();
  await db.insert(apiKeys).values({
    id,
    workspaceId,
    name,
    keyPrefix: prefix,
    keyHash: sha256(rawKey),
  });
  return { id, prefix };
}

export async function revokeApiKeyDb(workspaceId: string, keyId: string): Promise<void> {
  if (!hasDatabaseUrl) return;
  const db = getDb();
  await db
    .delete(apiKeys)
    .where(and(eq(apiKeys.id, keyId), eq(apiKeys.workspaceId, workspaceId)));
}

export async function updateUserProfileDb(
  userId: string,
  patch: { name?: string; email?: string }
): Promise<void> {
  if (!hasDatabaseUrl) return;
  const db = getDb();
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.name) updates.name = patch.name;
  if (patch.email) updates.email = patch.email.trim().toLowerCase();
  await db.update(users).set(updates).where(eq(users.id, userId)).catch(() => {});
}

/* ─── Pure State Mutation Helpers ─── */
export function logActivity(
  state: LoopsiiState,
  input: {
    projectId?: string | null;
    verb: string;
    targetType: string;
    targetTitle: string;
    href?: string;
    actorName?: string;
  }
) {
  state.activityEvents.unshift({
    id: makeToken("act"),
    projectId: input.projectId ?? null,
    actorName: input.actorName ?? state.user.name,
    verb: input.verb,
    targetType: input.targetType,
    targetTitle: input.targetTitle,
    href: input.href ?? "",
    createdAt: new Date().toISOString(),
  });
  if (state.activityEvents.length > 100) {
    state.activityEvents.length = 100;
  }
}

export function pushOutboxEmail(
  state: LoopsiiState,
  input: {
    toEmail: string;
    subject: string;
    body: string;
    actionUrl?: string;
  }
) {
  const item = {
    id: makeToken("mail"),
    toEmail: input.toEmail,
    subject: input.subject,
    body: input.body,
    actionUrl: input.actionUrl ?? "",
    createdAt: new Date().toISOString(),
  };
  state.outboxEmails.unshift(item);
  return item;
}

/* ─── Legacy public-page compatibility helpers (read-only snapshot fallback for unauthenticated public routes) ─── */
export function getState(): LoopsiiState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as LoopsiiState;
    }
  } catch {
    // ignore
  }
  return createSeedState();
}

export function mutateState<T>(fn: (state: LoopsiiState) => T): T {
  const state = getState();
  const result = fn(state);
  writeToDisk("default", state);
  return result;
}

export async function loadStateFromNeon(): Promise<LoopsiiState> {
  return loadWorkspaceState("default");
}

export async function saveStateToNeon(state: LoopsiiState): Promise<void> {
  return saveWorkspaceState("default", state);
}

export function resetState(): LoopsiiState {
  const seed = createSeedState();
  writeToDisk("default", seed);
  return seed;
}
