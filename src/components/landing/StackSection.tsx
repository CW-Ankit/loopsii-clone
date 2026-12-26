"use client";

import React, { useEffect, useState } from "react";
import { LoopsiiButton, LoopsiiDoubleLoop } from "./LoopsiiSvg";

type CompetitorTool = {
  role: string;
  color: string;
  brands: { name: string; price: number }[];
};

const COMPETITOR_STACK: CompetitorTool[] = [
  {
    role: "Docs & task lists",
    color: "#aac2aa",
    brands: [
      { name: "Notion", price: 120 },
      { name: "ClickUp", price: 84 },
      { name: "Asana", price: 132 },
      { name: "Trello", price: 60 },
    ],
  },
  {
    role: "Screen recordings",
    color: "#fa8e66",
    brands: [
      { name: "Loom", price: 180 },
      { name: "Tella", price: 156 },
      { name: "Claap", price: 384 },
    ],
  },
  {
    role: "Invoices & contracts",
    color: "#9ec3d5",
    brands: [
      { name: "Bonsai", price: 228 },
      { name: "Dubsado", price: 335 },
      { name: "HoneyBook", price: 348 },
    ],
  },
  {
    role: "Time tracking",
    color: "#c4f041",
    brands: [
      { name: "Toggl Track", price: 108 },
      { name: "Harvest", price: 132 },
    ],
  },
  {
    role: "AI meeting notes",
    color: "#f3bd77",
    brands: [
      { name: "Fireflies", price: 120 },
      { name: "Granola", price: 168 },
      { name: "Otter", price: 100 },
    ],
  },
  {
    role: "Voice dictation",
    color: "#bce6fa",
    brands: [
      { name: "Aqua Voice", price: 120 },
      { name: "Wispr Flow", price: 144 },
    ],
  },
];

const RING_PILLS = [
  { label: "Tasks", angle: -90 },
  { label: "Hours", angle: -30 },
  { label: "Invoice", angle: 30 },
  { label: "Recording", angle: 90 },
  { label: "Call", angle: 150 },
  { label: "Notes", angle: 210 },
];

export function StackSection() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2400);
    return () => clearInterval(id);
  }, []);

  const currentTools = COMPETITOR_STACK.map((tool, i) => {
    const active = tool.brands[(tick + i) % tool.brands.length];
    return { ...tool, active };
  });

  const totalCost = currentTools.reduce((acc, t) => acc + t.active.price, 0);

  return (
    <section id="why-loopsii" className="relative bg-[#f0f0f0] pt-[calc(110*var(--lp-s))] pb-[calc(80*var(--lp-s))]">
      {/* Header */}
      <div className="lp-container text-center space-y-[calc(18*var(--lp-s))] mb-[calc(70*var(--lp-s))]">
        <p className="lp-text-note text-black">the copy-paste tax</p>
        <h2 className="lp-h2 text-black max-w-[14em] mx-auto">
          Your workflow shouldn’t cost this much
        </h2>
      </div>

      {/* Competitor Grid + Stats */}
      <div className="relative border-t border-black/15">
        {/* Vertical hairlines */}
        <div className="hidden lg:grid grid-cols-6 absolute inset-0 pointer-events-none">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="border-r border-black/12 last:border-r-0" />
          ))}
        </div>

        <div className="lp-container relative z-10 py-[calc(50*var(--lp-s))]">
          {/* 6 cycling tool cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-5">
            {currentTools.map((tool) => (
              <div
                key={tool.role}
                className="rounded-[18px] bg-white p-5 flex flex-col justify-between aspect-square shadow-[0_8px_30px_-20px_rgba(0,0,0,0.18)] border border-black/5 transition-transform duration-500 hover:-translate-y-1"
              >
                <div>
                  <span
                    className="block w-8 h-8 rounded-[8px] mb-3"
                    style={{ backgroundColor: tool.color }}
                  />
                  <div className="text-[15px] font-semibold tracking-[-0.02em] text-black leading-tight">
                    {tool.active.name}
                  </div>
                  <div className="text-[11px] text-black/45 mt-1">{tool.role}</div>
                </div>
                <div className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] text-black">
                  ${tool.active.price}
                  <span className="text-[14px] font-medium text-black/70">/yr</span>
                </div>
              </div>
            ))}
          </div>

          {/* Handwritten copy-paste tax annotations */}
          <div className="hidden md:grid grid-cols-4 gap-4 mt-8 text-center">
            <span className="font-hand text-[20px] font-bold text-[#fa8e66] -rotate-2">
              pick the client &amp; project again
            </span>
            <span className="font-hand text-[20px] font-bold text-[#fa8e66] rotate-1">
              copy the scope into the contract
            </span>
            <span className="font-hand text-[20px] font-bold text-[#fa8e66] -rotate-1">
              log the call time by hand
            </span>
            <span className="font-hand text-[20px] font-bold text-[#fa8e66] rotate-2">
              re-type the hours on the invoice
            </span>
          </div>

          {/* Summary Stat Bar matching step_28_shot_7.png */}
          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-black/15 mt-10 divide-y md:divide-y-0 md:divide-x divide-black/15 bg-[#f0f0f0]/75 relative">
            <span className="hidden md:block lp-dot" style={{ left: "33.33%", top: 0 }} />
            <span className="hidden md:block lp-dot" style={{ left: "66.66%", top: 0 }} />
            <span className="hidden md:block lp-dot" style={{ left: "33.33%", top: "100%" }} />
            <span className="hidden md:block lp-dot" style={{ left: "66.66%", top: "100%" }} />

            <div className="py-8 px-6 text-center md:text-left">
              <div className="text-[48px] sm:text-[62px] font-semibold tracking-[-0.04em] leading-none text-black">
                ${totalCost}+
              </div>
              <div className="text-[14px] text-black/60 mt-1">a year</div>
            </div>
            <div className="py-8 px-6 text-center md:text-left">
              <div className="text-[48px] sm:text-[62px] font-semibold tracking-[-0.04em] leading-none text-black">
                6+
              </div>
              <div className="text-[14px] text-black/60 mt-1">logins</div>
            </div>
            <div className="py-8 px-6 flex items-center justify-center md:justify-start">
              <div className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.08] text-black">
                you keep them<br />in sync
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Consolidation Loop Diagram (step_28_shot_4.png & step_18.png) */}
      <div className="relative border-b border-black/15 py-[calc(90*var(--lp-s))]">
        <div className="hidden lg:grid grid-cols-6 absolute inset-0 pointer-events-none">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="border-r border-black/12 last:border-r-0" />
          ))}
        </div>

        <div className="lp-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            <div className="lg:col-span-3 text-center lg:text-left">
              <p className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.08] text-black">
                Your whole stack,<br />in one app
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col items-center">
              {/* Dashed circle + giant lime double loop + orbiting pills */}
              <div className="relative w-[300px] h-[300px] sm:w-[370px] sm:h-[370px] flex items-center justify-center">
                <div className="absolute inset-[10%] rounded-full border border-dashed border-black/70" />
                <LoopsiiDoubleLoop className="w-[62%] h-[62%] text-[#c4f041] absolute" />
                <div className="relative z-10 rounded-full bg-black text-white px-5 py-2.5 text-[14px] font-semibold shadow-md">
                  Client project
                </div>
                {RING_PILLS.map((pill) => {
                  const rad = (pill.angle * Math.PI) / 180;
                  const r = 40;
                  const left = Math.round((50 + Math.cos(rad) * r) * 1000) / 1000;
                  const top = Math.round((50 + Math.sin(rad) * r) * 1000) / 1000;
                  return (
                    <span
                      key={pill.label}
                      className="absolute rounded-full bg-white px-3.5 py-1.5 text-[12px] font-medium text-black shadow-sm border border-black/6"
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      {pill.label}
                    </span>
                  );
                })}
              </div>

              {/* Connector stem + Loopsii square icon + Loopsii pricing card */}
              <div className="w-12 h-12 rounded-[12px] bg-[#c4f041] flex items-center justify-center shadow-sm mt-2">
                <LoopsiiDoubleLoop className="w-7 h-6 text-black" />
              </div>
              <div className="w-px h-10 bg-black relative">
                <span className="lp-dot" style={{ left: "50%", top: "100%" }} />
              </div>

              <div className="w-full max-w-[354px] rounded-[18px] bg-white pt-6 pb-5 px-6 text-center shadow-[0_14px_40px_-24px_rgba(0,0,0,0.2)] border border-black/6">
                <div className="text-[24px] font-semibold tracking-[-0.03em] text-black">
                  Loopsii
                </div>
                <div className="text-[12px] font-medium text-black/65 mt-0.5">
                  All of the above
                </div>
                <div className="mt-5 flex items-baseline justify-center gap-0.5">
                  <span className="text-[20px] font-medium text-black/75">$</span>
                  <span className="text-[52px] font-semibold tracking-[-0.04em] leading-none text-black">
                    120
                  </span>
                  <span className="text-[20px] font-medium text-black/75">/yr</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 text-center lg:text-right">
              <p className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.08] text-black">
                Everything on it,<br />connected.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Lime Import Banner */}
      <div className="lp-container mt-[calc(60*var(--lp-s))]">
        <div className="rounded-[24px] bg-[#c4f041] px-7 sm:px-12 py-10 sm:py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <h3 className="lp-h3 text-black max-w-[11em]">
            Move in without leaving anything behind
          </h3>
          <div className="max-w-[440px] space-y-5">
            <p className="lp-text-copy font-medium text-black leading-[1.45]">
              Bring your recordings, meeting notes, docs and hours with you — dates, projects and links intact. Import twice, get no duplicates.
            </p>
            <LoopsiiButton href="/sign-up" size="md">
              Try it free for 14 days
            </LoopsiiButton>
          </div>
        </div>
      </div>
    </section>
  );
}
