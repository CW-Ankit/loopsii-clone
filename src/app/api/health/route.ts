import { NextResponse } from "next/server";
import { hasDatabaseUrl } from "@/db";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "loopsii-clone",
    storageMode: hasDatabaseUrl ? "neon-postgres" : "local-json-prototype",
    aiMode: process.env.GOOGLE_GENERATIVE_AI_API_KEY ? "gemini-live" : "smart-fallback",
    timestamp: new Date().toISOString(),
  });
}
