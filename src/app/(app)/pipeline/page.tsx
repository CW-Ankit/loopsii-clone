"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import type { DealItem, DealStage } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const STAGES: Array<{ key: DealStage; label: string; color: string }> = [
  { key: "lead", label: "Lead", color: "#f0f0eb" },
  { key: "discovery", label: "Discovery", color: "#bce6fa" },
  { key: "proposal", label: "Proposal", color: "#f3bd77" },
  { key: "negotiation", label: "Negotiation", color: "#aac2aa" },
  { key: "won", label: "Won", color: "#c4f041" },
];

export default function PipelinePage() {
  const { notify } = useWorkspace();
  const [deals, setDeals] = useState<DealItem[]>([]);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [valueDollars, setValueDollars] = useState("6500");
  const [probability, setProbability] = useState("50");

  const loadDeals = async () => {
    const res = await fetch("/api/deals");
    if (res.ok) setDeals(await res.json());
  };

  useEffect(() => {
    loadDeals();
  }, []);

  const addDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        company: company || "Prospect",
        valueCents: Math.round(Number(valueDollars || 0) * 100),
        probability: Number(probability || 50),
        stage: "lead",
      }),
    });
    if (res.ok) {
      setTitle("");
      setCompany("");
      await loadDeals();
      notify("Deal added to pipeline", "success");
    }
  };

  const moveStage = async (id: string, stage: DealStage) => {
    const probMap: Record<DealStage, number> = {
      lead: 20,
      discovery: 45,
      proposal: 70,
      negotiation: 85,
      won: 100,
      lost: 0,
    };
    await fetch(`/api/deals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage, probability: probMap[stage] }),
    });
    await loadDeals();
  };

  const removeDeal = async (id: string) => {
    await fetch(`/api/deals/${id}`, { method: "DELETE" });
    await loadDeals();
    notify("Deal removed");
  };

  const totalPipeline = deals
    .filter((d) => d.stage !== "lost")
    .reduce((s, d) => s + d.valueCents, 0);
  const weightedForecast = deals
    .filter((d) => d.stage !== "lost")
    .reduce((s, d) => s + Math.round((d.valueCents * d.probability) / 100), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Deal Pipeline</h1>
          <p className="text-sm text-[#66665f]">
            Track incoming leads by stage with odds of closing and weighted revenue.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-xl border border-[#e7e7e2] bg-white px-4 py-2 text-right">
            <div className="text-[10px] uppercase text-[#777]">Total Pipeline</div>
            <div className="font-mono-code text-sm font-semibold">{formatCurrency(totalPipeline)}</div>
          </div>
          <div className="rounded-xl border border-[#9cc423] bg-[#c4f041]/25 px-4 py-2 text-right">
            <div className="text-[10px] uppercase text-[#3b4d00]">Weighted Forecast</div>
            <div className="font-mono-code text-sm font-semibold">{formatCurrency(weightedForecast)}</div>
          </div>
        </div>
      </div>

      <form
        onSubmit={addDeal}
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#e7e7e2] bg-white p-3.5"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Deal name (e.g. Webflow Marketing Site)..."
          className="flex-1 min-w-[200px] rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
        />
        <input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company"
          className="w-40 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
        />
        <input
          type="number"
          value={valueDollars}
          onChange={(e) => setValueDollars(e.target.value)}
          placeholder="Value $"
          className="w-28 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm font-mono-code"
        />
        <input
          type="number"
          min={0}
          max={100}
          value={probability}
          onChange={(e) => setProbability(e.target.value)}
          placeholder="Odds %"
          className="w-20 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm font-mono-code"
        />
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black">
          <Plus className="h-3.5 w-3.5" /> Add Deal
        </button>
      </form>

      <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-5 gap-3 min-w-[960px]">
          {STAGES.map((stage) => {
            const items = deals.filter((d) => d.stage === stage.key);
            return (
              <div
                key={stage.key}
                className="min-w-0 rounded-2xl border border-[#e7e7e2] bg-[#fafaf8] p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: stage.color }} />
                    {stage.label}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-mono-code border border-[#e7e7e2]">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2 min-h-[100px]">
                  {items.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-xl border border-[#e7e7e2] bg-white p-3 space-y-2"
                    >
                      <div className="text-[13px] font-semibold leading-snug">{d.title}</div>
                      <div className="text-[11px] text-[#666]">{d.company}</div>
                      <div className="flex items-center justify-between text-xs font-mono-code">
                        <span className="font-semibold text-black">{formatCurrency(d.valueCents)}</span>
                        <span className="text-[#666]">{d.probability}%</span>
                      </div>
                      <div className="flex items-center justify-between gap-1 pt-1">
                        <select
                          value={d.stage}
                          onChange={(e) => moveStage(d.id, e.target.value as DealStage)}
                          className="rounded-lg border border-[#e7e7e2] bg-[#fafaf8] px-1.5 py-1 text-[10px]"
                        >
                          {STAGES.map((s) => (
                            <option key={s.key} value={s.key}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => removeDeal(d.id)}
                          className="p-1 text-[#888] hover:text-red-600"
                          title="Delete deal"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
