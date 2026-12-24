import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { loadStateFromNeon, resetState, saveStateToNeon } from "@/lib/store";

export async function GET() {
  const state = await loadStateFromNeon();
  return NextResponse.json(state);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body?.action === "reset") {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required to reset workspace state" },
        { status: 401 }
      );
    }
    const fresh = resetState();
    await saveStateToNeon(fresh);
    return NextResponse.json(fresh);
  }
  return NextResponse.json(await loadStateFromNeon());
}
