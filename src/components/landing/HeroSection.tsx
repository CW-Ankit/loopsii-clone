"use client";

import React, { useEffect, useState } from "react";
import { LoopsiiSingleLoop } from "./LoopsiiSvg";

const HERO_WORDS = [
  "client calls",
  "clients",
  "time tracking",
  "proposals",
  "invoices",
  "recordings",
  "meetings",
];

/** Exact 9×3 pastel geometric mosaic matched cell-for-cell to final_step_129.png */
type TileShape = {
  d: string;
  fill: string;
  bg?: string;
  isCenterLoop?: boolean;
};

const ROW_1: TileShape[] = [
  { d: "M0,0 H100 V100 A100,100 0 0 1 0,0 Z", fill: "var(--lp-sky)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-sage)" },
  { d: "M0,50 A50,50 0 0 1 100,50 V100 H0 Z", fill: "var(--lp-coral)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-main)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-sage)" },
  { d: "M100,0 C44.77,0 0,44.77 0,100 C55.23,100 100,55.23 100,0 Z", fill: "var(--lp-main)" },
  { d: "M0,0 H100 L0,100 Z", fill: "var(--lp-coral)" },
  { d: "M100,0 V100 H0 Z", fill: "var(--lp-apricot)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-coral)" },
];

const ROW_2: TileShape[] = [
  { d: "M50,0 L100,50 L50,100 L0,50 Z", fill: "var(--lp-main)" },
  { d: "M0,0 H50 A50,50 0 0 0 100,50 V100 H0 Z", fill: "var(--lp-apricot)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-coral)" },
  { d: "M50,0 L100,50 L50,100 L0,50 Z", fill: "var(--lp-sky)" },
  { d: "M50,0 A50,50 0 1 1 50,100 A50,50 0 1 1 50,0 Z", fill: "var(--lp-coral)", isCenterLoop: true },
  { d: "M50,0 A50,50 0 1 1 50,100 A50,50 0 1 1 50,0 Z", fill: "var(--lp-sky)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-sage)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-sage)" },
  { d: "M0,50 A50,50 0 0 1 100,50 V100 H0 Z", fill: "var(--lp-main)" },
];

const ROW_3: TileShape[] = [
  { d: "M0,100 L100,0 V100 Z", fill: "var(--lp-sage)" },
  { d: "M50,0 A50,50 0 1 1 50,100 A50,50 0 1 1 50,0 Z", fill: "var(--lp-lime-light)" },
  { d: "M0,100 V0 L100,100 Z", fill: "var(--lp-sage)" },
  { d: "M100,0 C44.77,0 0,44.77 0,100 C55.23,100 100,55.23 100,0 Z", fill: "var(--lp-coral)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-sage)" },
  { d: "M50,0 A50,50 0 1 1 50,100 A50,50 0 1 1 50,0 Z", fill: "var(--lp-lime-light)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-sky)" },
  { d: "M0,0 H100 V100 H0 Z", fill: "var(--lp-main)" },
  { d: "M0,50 A50,50 0 0 1 100,50 V100 H0 Z", fill: "var(--lp-lime-light)" },
];

const ALL_TILES = [...ROW_1, ...ROW_2, ...ROW_3];

export function HeroSection() {
  const [wordIdx, setWordIdx] = useState(0);
  const [pulseIdx, setPulseIdx] = useState<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % HERO_WORDS.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setPulseIdx(Math.floor(Math.random() * ALL_TILES.length));
      setTimeout(() => setPulseIdx(null), 900);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      className="relative flex flex-col justify-between pt-[calc(140*var(--lp-s))] lg:min-h-[100lvh]"
      style={{ backgroundColor: "var(--lp-grey)" }}
    >
      {/* Top headline + subhead row */}
      <div className="lp-container relative pb-[calc(34*var(--lp-s))]">
        <div className="grid grid-cols-12 items-end gap-y-6">
          <div className="col-span-12 lg:col-span-8">
            <h1 className="lp-h1 text-black select-none">
              <span className="block">One app for</span>
              <span className="flex flex-wrap items-baseline">
                <span className="pr-[0.22em]">your</span>
                <span className="relative inline-block overflow-hidden min-h-[1.06em]">
                  <span key={HERO_WORDS[wordIdx]} className="lp-word-enter">
                    {HERO_WORDS[wordIdx]}
                  </span>
                </span>
              </span>
            </h1>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:justify-self-end lg:max-w-[20em]">
            <h2 className="lp-text-xl text-black">
              The all-in-one app for freelancers. Like a personal manager, it keeps your clients, calls, tasks and hours connected.
            </h2>
          </div>
        </div>
        {/* Full-width bottom hairline */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-black/20" />
      </div>

      {/* Bottom framed geometric mosaic stage */}
      <div className="relative flex-1 flex items-center lg:items-end pt-[calc(44*var(--lp-s))] lg:pt-[calc(88*var(--lp-s))] pb-[calc(44*var(--lp-s))] lg:pb-[calc(58*var(--lp-s))]">
        {/* Vertical guide lines spanning full bottom frame */}
        <div
          className="hidden md:block absolute top-0 bottom-0 w-px bg-black/20 pointer-events-none"
          style={{ left: "17.2%" }}
        />
        <div
          className="hidden md:block absolute top-0 bottom-0 w-px bg-black/20 pointer-events-none"
          style={{ right: "17.2%" }}
        />

        <div className="relative w-full">
          {/* Top & Bottom horizontal guide lines */}
          <div className="absolute top-0 left-0 right-0 h-px bg-black/20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-black/20 pointer-events-none" />

          {/* Corner black square dots at intersections */}
          <span className="hidden md:block lp-dot" style={{ left: "17.2%", top: 0 }} />
          <span className="hidden md:block lp-dot" style={{ left: "82.8%", top: 0 }} />
          <span className="hidden md:block lp-dot" style={{ left: "17.2%", top: "100%" }} />
          <span className="hidden md:block lp-dot" style={{ left: "82.8%", top: "100%" }} />

          {/* 4 Corner uppercase micro-labels */}
          <span
            className="hidden md:block lp-label absolute text-black/90 whitespace-nowrap"
            style={{ right: "calc(82.8% + 10px)", top: "-18px" }}
          >
            EDITS
          </span>
          <span
            className="hidden md:block lp-label absolute text-black/90 whitespace-nowrap"
            style={{ left: "calc(82.8% + 10px)", top: "-18px" }}
          >
            TIME MANAGEMENT
          </span>
          <span
            className="hidden md:block lp-label absolute text-black/90 whitespace-nowrap"
            style={{ right: "calc(82.8% + 10px)", bottom: "-18px" }}
          >
            INVOICES
          </span>
          <span
            className="hidden md:block lp-label absolute text-black/90 whitespace-nowrap"
            style={{ left: "calc(82.8% + 10px)", bottom: "-18px" }}
          >
            COMMUNICATION
          </span>

          {/* Centered 9×3 mosaic container aligned to vertical hairlines */}
          <div className="mx-auto w-[92%] md:w-[65.6%]">
            <div className="grid grid-cols-9 w-full">
              {ALL_TILES.map((tile, idx) => {
                const isPulsing = pulseIdx === idx && !tile.isCenterLoop;
                return (
                  <div
                    key={idx}
                    className="relative aspect-square overflow-hidden bg-[#f4f4f2]/70"
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full block transition-transform duration-700 ease-out hover:scale-95"
                      style={{
                        transform: isPulsing ? "rotate(90deg) scale(0.92)" : "rotate(0deg) scale(1)",
                      }}
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path d={tile.d} fill={tile.fill} />
                    </svg>
                    {tile.isCenterLoop && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <LoopsiiSingleLoop className="w-[38%] h-[38%] text-black transition-transform duration-500 hover:rotate-180" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
