import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { appState } from "@/db/schema";
import type { LoopsiiState } from "./types";
import { createSeedState } from "./seed-data";
import { makeToken } from "./utils";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "loopsii-state.json");

const globalForStore = globalThis as unknown as {
  __loopsiiState?: LoopsiiState;
  __loopsiiSyncedAt?: number;
};

function readFromDisk(): LoopsiiState | null {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw) as LoopsiiState;
  } catch {
    return null;
  }
}

function writeToDisk(state: LoopsiiState): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Ignore on read-only serverless runtimes (Netlify Functions)
  }
}

async function pushToNeon(state: LoopsiiState): Promise<void> {
  if (!hasDatabaseUrl) return;
  try {
    const db = getDb();
    await db
      .insert(appState)
      .values({ id: "default", data: state, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: appState.id,
        set: { data: state, updatedAt: new Date() },
      });
  } catch {
    // Best-effort async flush when called from sync helpers
  }
}

export async function loadStateFromNeon(): Promise<LoopsiiState> {
  if (!hasDatabaseUrl) return getState();
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(appState)
      .where(eq(appState.id, "default"))
      .limit(1);
    if (rows[0]?.data) {
      const loaded = rows[0].data as LoopsiiState;
      globalForStore.__loopsiiState = loaded;
      globalForStore.__loopsiiSyncedAt = Date.now();
      return loaded;
    }
    const seed = createSeedState();
    await db.insert(appState).values({ id: "default", data: seed }).onConflictDoNothing();
    globalForStore.__loopsiiState = seed;
    globalForStore.__loopsiiSyncedAt = Date.now();
    return seed;
  } catch {
    return getState();
  }
}

export async function saveStateToNeon(state: LoopsiiState): Promise<void> {
  globalForStore.__loopsiiState = state;
  writeToDisk(state);
  await pushToNeon(state);
}

export function getState(): LoopsiiState {
  if (!globalForStore.__loopsiiState) {
    const disk = readFromDisk();
    if (disk) {
      globalForStore.__loopsiiState = disk;
    } else {
      const seed = createSeedState();
      globalForStore.__loopsiiState = seed;
      writeToDisk(seed);
    }
  }
  return globalForStore.__loopsiiState;
}

export function mutateState<T>(fn: (state: LoopsiiState) => T): T {
  const state = getState();
  const result = fn(state);
  writeToDisk(state);
  if (hasDatabaseUrl) {
    void pushToNeon(state);
  }
  return result;
}

export function resetState(): LoopsiiState {
  const seed = createSeedState();
  globalForStore.__loopsiiState = seed;
  writeToDisk(seed);
  if (hasDatabaseUrl) {
    void pushToNeon(seed);
  }
  return seed;
}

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
