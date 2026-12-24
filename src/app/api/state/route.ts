import { NextRequest, NextResponse } from "next/server";
import { getState, resetState } from "@/lib/store";

export async function GET() {
  return NextResponse.json(getState());
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body?.action === "reset") {
    return NextResponse.json(resetState());
  }
  return NextResponse.json(getState());
}
