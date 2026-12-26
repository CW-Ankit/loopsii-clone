import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth";
import { loadWorkspaceState, logActivity, mutateWorkspaceState } from "@/lib/store";
import type { DealItem, DealStage } from "@/lib/types";
import { makeToken } from "@/lib/utils";

const DEFAULT_DEALS: DealItem[] = [
  {
    id: "deal_seed_1",
    clientId: null,
    title: "Q1 Product Site Redesign",
    company: "Linearity Labs",
    valueCents: 1450000,
    probability: 75,
    stage: "proposal",
    expectedClose: "2027-01-18",
    notes: "Follow up on annual retainer option after proposal review.",
    createdAt: "2026-12-15T10:00:00.000Z",
  },
  {
    id: "deal_seed_2",
    clientId: null,
    title: "Design System Audit",
    company: "Cinder Health",
    valueCents: 820000,
    probability: 45,
    stage: "discovery",
    expectedClose: "2027-01-30",
    notes: "Intro call went great — waiting for Figma library access.",
    createdAt: "2026-12-18T14:00:00.000Z",
  },
  {
    id: "deal_seed_3",
    clientId: null,
    title: "Brand Refresh & Launch Kit",
    company: "Marrow Studio",
    valueCents: 980000,
    probability: 90,
    stage: "negotiation",
    expectedClose: "2027-01-09",
    notes: "MSA under review with founder.",
    createdAt: "2026-12-20T09:00:00.000Z",
  },
];

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const s = await loadWorkspaceState(session.workspaceId);
  if (!s.deals) {
    await mutateWorkspaceState(session.workspaceId, (st) => {
      if (!st.deals) st.deals = DEFAULT_DEALS;
    });
    return NextResponse.json(DEFAULT_DEALS);
  }
  return NextResponse.json(s.deals);
}

export async function POST(req: NextRequest) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const title = String(body?.title ?? "").trim();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });

  const { result: deal } = await mutateWorkspaceState(session.workspaceId, (s) => {
    if (!s.deals) s.deals = DEFAULT_DEALS;
    const item: DealItem = {
      id: makeToken("deal"),
      clientId: body?.clientId || null,
      title,
      company: String(body?.company ?? "New Prospect"),
      valueCents: Math.max(0, Math.round(Number(body?.valueCents ?? 0))),
      probability: Math.min(100, Math.max(0, Math.round(Number(body?.probability ?? 40)))),
      stage: (body?.stage ?? "lead") as DealStage,
      expectedClose: String(body?.expectedClose ?? ""),
      notes: String(body?.notes ?? ""),
      createdAt: new Date().toISOString(),
    };
    s.deals.unshift(item);
    logActivity(s, {
      verb: "added deal to pipeline",
      targetType: "deal",
      targetTitle: `${item.company} · ${item.title}`,
      href: "/income",
    });
    return item;
  });

  return NextResponse.json(deal, { status: 201 });
}
