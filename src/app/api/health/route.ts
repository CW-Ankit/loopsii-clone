import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";

export async function GET() {
  let dbStatus: "connected" | "not_configured" | "error" = hasDatabaseUrl
    ? "error"
    : "not_configured";

  if (hasDatabaseUrl) {
    try {
      const db = getDb();
      await db.execute(sql`SELECT 1`);
      dbStatus = "connected";
    } catch {
      dbStatus = "error";
    }
  }

  return NextResponse.json({
    ok: true,
    service: "loopsii-clone",
    deploymentTarget: "netlify",
    storageMode: hasDatabaseUrl ? "neon-postgres" : "local-json-prototype",
    dbStatus,
    aiMode: process.env.GOOGLE_GENERATIVE_AI_API_KEY
      ? "gemini-live"
      : "smart-fallback",
    timestamp: new Date().toISOString(),
  });
}
