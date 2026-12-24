import fs from "node:fs";
import path from "node:path";
import type { LoopsiiState } from "./types";
import { createSeedState } from "./seed-data";
import { makeToken } from "./utils";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "loopsii-state.json");

// Global fallback for serverless / read-only FS environments
const globalForStore = globalThis as unknown as {
  __loopsiiState?: LoopsiiState;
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
    // Ignore on read-only serverless runtimes; in-memory state stays intact
  }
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
  return result;
}

export function resetState(): LoopsiiState {
  const seed = createSeedState();
  globalForStore.__loopsiiState = seed;
  writeToDisk(seed);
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
