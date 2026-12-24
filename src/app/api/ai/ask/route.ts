import { NextRequest, NextResponse } from "next/server";
import { askLoopsii } from "@/lib/ai";
import { getState } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const question = String(body?.question ?? "").trim();
  if (!question) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }
  const result = await askLoopsii(question, getState());
  return NextResponse.json(result);
}
