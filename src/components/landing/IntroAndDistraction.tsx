"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Clock, FileText, MessageSquare, Mic, Send, Sparkles, Timer } from "lucide-react";
import { LoopsiiSingleLoop } from "./LoopsiiSvg";

const ORBIT_TILES = [
  { color: "#c4f041", shape: "circle", angle: -90, icon: MessageSquare },
  { color: "#aac2aa", shape: "square", angle: -45, rotate: 14, icon: Timer },
  { color: "#bce6fa", shape: "square", angle: 0, rotate: 0, icon: Mic },
  { color: "#f3bd77", shape: "square", angle: 45, rotate: -34, icon: Calendar },
  { color: "#e0f661", shape: "circle", angle: 90, icon: Sparkles },
  { color: "#9ec3d5", shape: "circle", angle: 135, icon: FileText },
  { color: "#bce6fa", shape: "square", angle: 180, rotate: 0, icon: Clock },
  { color: "#f3bd77", shape: "square", angle: 225, rotate: 45, icon: Send },
];

const PAIN_PILLS = [
  { text: "Forgot to start the timer", top: "12%", left: "9%", rot: "-3deg", drift: "a" },
  { text: "Where's that file?", top: "13%", right: "14%", rot: "2.5deg", drift: "b" },
  { text: "How long was that call?", top: "29%", left: "58%", rot: "-2deg", drift: "a" },
  { text: "Did I send that invoice?", top: "23%", left: "5%", rot: "2.5deg", drift: "b" },
  { text: "What changed last round?", top: "24%", right: "3%", rot: "-2.5deg", drift: "a" },
  { text: "Following up. Again.", top: "63%", left: "12%", rot: "2deg", drift: "b" },
  { text: "Is this profitable?", top: "68%", left: "44%", rot: "-1.5deg", drift: "a" },
  { text: "\"Just one more change\"", top: "74%", right: "12%", rot: "3deg", drift: "b" },
  { text: "Where's that client task?", top: "82%", left: "18%", rot: "-2.5deg", drift: "a" },
  { text: "Chasing feedback", top: "86%", left: "55%", rot: "2deg", drift: "b" },
  { text: "Did I log those hours?", top: "24%", left: "34%", rot: "1.5deg", drift: "b" },
];

export function IntroAndDistraction() {
  const [orbitDeg, setOrbitDeg] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setOrbitDeg((window.scrollY * 0.045) % 360);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* ─── Section 1: What is Loopsii (.intro) ─── */}
      <section className="relative bg-[#f0f0f0] lp-grid-lines pt-[calc(110*var(--lp-s))] pb-[calc(160*var(--lp-s))]">
        <div className="lp-container">
          <div className="grid grid-cols-12 gap-y-6 items-start">
            <div className="col-span-12 lg:col-span-4">
              <p className="lp-text-note text-black">What is Loopsii</p>
            </div>
            <div className="col-span-12 lg:col-span-8">
              <h2
                className="lp-h3 text-black font-medium max-w-[19em]"
                style={{ fontWeight: 500, letterSpacing: "-0.025em", lineHeight: 1.08 }}
              >
                Loopsii helps freelance designers and developers manage their entire workflow in one app. There’s less to organize and more time to do the work.
              </h2>
            </div>
          </div>

          {/* Orbit Loop Stage */}
          <div className="relative mt-[calc(130*var(--lp-s))] flex flex-col lg:flex-row items-center justify-center gap-[calc(70*var(--lp-s))]">
            {/* Spacer for balanced centering on desktop */}
            <div className="hidden lg:block w-[calc(320*var(--lp-s))]" />

            {/* Central Coral Circle + 8 Orbiting Pastel Tiles */}
            <div className="relative shrink-0 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] flex items-center justify-center">
              {/* Orbiting ring */}
              <div
                className="absolute inset-0 transition-transform duration-150 ease-out"
                style={{ transform: `rotate(${orbitDeg}deg)` }}
              >
                {ORBIT_TILES.map((tile, i) => {
                  const rad = (tile.angle * Math.PI) / 180;
                  const radiusPct = 38;
                  const left = Math.round((50 + Math.cos(rad) * radiusPct) * 1000) / 1000;
                  const top = Math.round((50 + Math.sin(rad) * radiusPct) * 1000) / 1000;
                  const Icon = tile.icon;
                  return (
                    <div
                      key={i}
                      className="absolute flex items-center justify-center shadow-xs"
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        width: "19%",
                        height: "19%",
                        backgroundColor: tile.color,
                        borderRadius: tile.shape === "circle" ? "999px" : "2px",
                        transform: `translate(-50%, -50%) rotate(${(tile.rotate ?? 0) - orbitDeg}deg)`,
                      }}
                    >
                      <Icon className="w-[34%] h-[34%] text-black stroke-[2.2]" />
                    </div>
                  );
                })}
              </div>

              {/* Center Coral Loop Circle */}
              <div className="relative z-10 w-[39%] h-[39%] rounded-full bg-[#fa8e66] flex items-center justify-center shadow-sm">
                <LoopsiiSingleLoop className="w-[42%] h-[42%] text-black" />
              </div>
            </div>

            {/* Right caption */}
            <p className="w-full lg:w-[calc(340*var(--lp-s))] text-[max(15px,calc(22*var(--lp-s)))] font-medium tracking-[-0.02em] leading-[1.35] text-black text-center lg:text-left">
              Every project follows a familiar loop. Loopsii keeps it moving, so you don’t have to think about what comes next.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Section 2: Distraction (Dark Full-Bleed Band) ─── */}
      <section
        id="distraction-band"
        className="relative -mt-6 px-3 sm:px-6 pb-8 bg-[#f0f0f0]"
      >
        <div
          className="relative w-full min-h-[92lvh] rounded-t-[28px] rounded-b-[28px] overflow-hidden text-white flex flex-col justify-center"
          style={{
            background:
              "radial-gradient(ellipse 46% 52% at 50% 62%, rgba(92,58,36,0.58) 0%, rgba(36,34,32,0.92) 55%, #1d1d1c 100%)",
          }}
        >
          {/* Subtle atmospheric blur glow mimicking dark studio portrait */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 48%, rgba(250,142,102,0.14) 0%, transparent 45%), linear-gradient(180deg, rgba(20,20,20,0.45) 0%, rgba(20,20,20,0.75) 100%)",
            }}
          />

          {/* Framed subtle white hairlines + white corner dots */}
          <div className="hidden md:block absolute top-0 bottom-0 left-[14%] w-px bg-white/15 pointer-events-none" />
          <div className="hidden md:block absolute top-0 bottom-0 right-[14%] w-px bg-white/15 pointer-events-none" />
          <div className="hidden md:block absolute top-[34%] left-0 right-0 h-px bg-white/15 pointer-events-none" />
          <div className="hidden md:block absolute bottom-[30%] left-0 right-0 h-px bg-white/15 pointer-events-none" />
          <span className="hidden md:block lp-dot lp-dot-white" style={{ left: "14%", top: "34%" }} />
          <span className="hidden md:block lp-dot lp-dot-white" style={{ left: "86%", top: "34%" }} />
          <span className="hidden md:block lp-dot lp-dot-white" style={{ left: "14%", top: "70%" }} />
          <span className="hidden md:block lp-dot lp-dot-white" style={{ left: "86%", top: "70%" }} />

          {/* Floating Pain-Point Pills */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {PAIN_PILLS.map((pill, idx) => (
              <div
                key={pill.text}
                className={`hidden md:inline-flex absolute items-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-4 py-2 text-[13px] font-medium text-white/90 shadow-lg ${
                  pill.drift === "a" ? "lp-pill-drift-a" : "lp-pill-drift-b"
                }`}
                style={
                  {
                    top: pill.top,
                    left: pill.left,
                    right: pill.right,
                    "--rot": pill.rot,
                    animationDelay: `${idx * 0.4}s`,
                  } as React.CSSProperties
                }
              >
                {pill.text}
              </div>
            ))}
          </div>

          {/* Center headline matching step_10.png */}
          <div className="relative z-10 mx-auto w-[92%] md:w-[68%] py-20 text-left">
            <h2
              className="font-medium tracking-[-0.03em] text-white"
              style={{
                fontSize: "clamp(32px, calc(74 * var(--lp-s)), 64px)",
                lineHeight: 1.04,
              }}
            >
              <span className="block">Too many things</span>
              <span className="flex flex-wrap items-baseline gap-x-4">
                <span>pulling you away</span>
                <span className="text-white/75 font-light mx-1">(</span>
                <span className="text-white/75 font-light mx-1">)</span>
                <span>from the work that</span>
              </span>
              <span className="block md:text-right mt-1">actually matters</span>
            </h2>

            {/* Mobile pills list */}
            <div className="flex md:hidden flex-wrap gap-2 mt-10">
              {PAIN_PILLS.slice(0, 7).map((pill) => (
                <span
                  key={pill.text}
                  className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white/90"
                >
                  {pill.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
