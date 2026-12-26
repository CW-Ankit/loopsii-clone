"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { ArrowDiag, LoopsiiButton, LoopsiiWordmark } from "./LoopsiiSvg";

const PRICING_FEATURES = [
  "Unlimited projects, clients & time tracking",
  "Meeting and screen recording with AI summaries",
  "Dictation in any app on your Mac or PC",
  "Tasks, invoices & client management",
  "AI assistant to manage your workflow",
];

const ROADMAP_CARDS = [
  {
    num: "01",
    status: "Live",
    bg: "#9ec3d5",
    items: [
      "Clients, projects and task boards.",
      "Time tracking, timesheets and reports.",
      "Call and screen recording on Mac, and on Windows in beta. No bot.",
      "AI notes, tasks and search across calls.",
    ],
  },
  {
    num: "02",
    status: "Live",
    bg: "#f3bd77",
    items: [
      "Client portal for approvals and files.",
      "Estimates, proposals and agreements.",
      "Gantt timeline with milestones.",
    ],
  },
  {
    num: "03",
    status: "Up Next",
    bg: "#aac2aa",
    items: [
      "Income goals and deal pipeline.",
      "Capacity view across all projects.",
      "Change requests and scope tracking.",
    ],
  },
  {
    num: "04",
    status: "Up Next",
    bg: "#fa8e66",
    items: [
      "Windows app out of beta.",
      "Full web platform in both desktop apps.",
      "Mobile app for iOS.",
    ],
  },
];

const FAQS: { id: string; q: string; a: React.ReactNode }[] = [
  {
    id: "faq-bot",
    q: "Does Loopsii add a bot to my client calls?",
    a: "No. Loopsii’s desktop app records on your own computer, so your client sees just you. No mystery guest called “Notetaker” in the corner.",
  },
  {
    id: "faq-mac",
    q: "Do I need a Mac to use Loopsii?",
    a: "No. Call and screen recordings, and dictation in other apps, need the desktop app, on a Mac or on Windows. Loopsii for Mac works on Apple silicon with macOS 14.4 or later, and screencasts need macOS 15. Loopsii for Windows is in beta and needs Windows 11. Everything else runs in any browser. There’s no iOS app today. It’s Up next on the roadmap, with no date.",
  },
  {
    id: "faq-price",
    q: "How much does Loopsii cost?",
    a: "$12 a month, or $120 a year to save 17%. One plan with everything in it, so there are no tiers to decode. Try Loopsii free for 14 days, no card needed.",
  },
  {
    id: "faq-recordings",
    q: "What happens to my call recordings and transcripts?",
    a: "Transcription runs on your own computer. The transcript syncs to your account, so Loopsii can write your notes. By default, the audio and a video of the call upload too. In the desktop app’s settings you can stop the audio upload and stop recording the video; a recorded video carries the call’s sound. Chat messages from Google Meet and Zoom calls are saved to the meeting in your account, even with both off. Turn off “Save the in-call chat” to stop that. Your meeting content never trains third-party AI models.",
  },
  {
    id: "faq-ai",
    q: "Can I use Loopsii with Claude or ChatGPT?",
    a: (
      <>
        Yes, and with Codex, Cursor or any other MCP client, through the{" "}
        <Link href="/connect" className="underline underline-offset-2 text-black hover:opacity-70">
          Loopsii connector
        </Link>
        . Ask them what you agreed on last Tuesday’s call instead of scrolling through the transcript. They can read, add and edit your clients, projects, tasks, documents and hours. Deleting something, changing an invoice, turning on a public link or posting a comment your client will read waits until you confirm it in Loopsii.
      </>
    ),
  },
  {
    id: "faq-dictation",
    q: "Can I dictate instead of typing?",
    a: "Yes. In the desktop app, on a Mac or on Windows, hold the dictation key (fn on a Mac, Ctrl + Win on Windows), speak and let go. Clean, punctuated text lands wherever your cursor is, in any app, with filler words like “um” left out. There’s a hands-free mode too: on a Mac, press fn twice. In the browser, the mic in Ask Loopsii does the same.",
  },
  {
    id: "faq-studios",
    q: "Can my studio use Loopsii?",
    a: "Not as a team yet. Loopsii is built for freelancers, one person today. Teams may come later. Until then, your studio of one is very welcome.",
  },
];

/** Live analog clock with animated pastel confetti shapes inside the clock face */
function WaitlistClock() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [angles, setAngles] = useState({ h: 310, m: 120, s: 210 });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const s = now.getSeconds() + now.getMilliseconds() / 1000;
      const m = now.getMinutes() + s / 60;
      const h = (now.getHours() % 12) + m / 60;
      setAngles({ h: h * 30, m: m * 6, s: s * 6 });
    };
    updateClock();
    const id = setInterval(updateClock, 250);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 340;
    canvas.width = size;
    canvas.height = size;
    const r = size / 2;

    const colors = ["#c4f041", "#fa8e66", "#bce6fa", "#aac2aa", "#f3bd77"];
    const shapes = Array.from({ length: 16 }).map((_, i) => ({
      x: r + (Math.random() - 0.5) * 210,
      y: r + 15 + Math.random() * 115,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 0.15 + Math.random() * 0.25,
      sz: 14 + (i % 4) * 5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.015,
      color: colors[i % colors.length],
      kind: i % 3, // 0 square, 1 circle, 2 triangle
    }));

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(r, r, r - 6, 0, Math.PI * 2);
      ctx.clip();

      for (const p of shapes) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > size - 20) {
          p.y = 28;
          p.x = r + (Math.random() - 0.5) * 180;
        }
        if (p.x < 24 || p.x > size - 24) p.vx *= -1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.kind === 0) {
          ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz);
        } else if (p.kind === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.sz / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.sz / 2);
          ctx.lineTo(p.sz / 2, p.sz / 2);
          ctx.lineTo(-p.sz / 2, p.sz / 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative w-[270px] h-[270px] sm:w-[340px] sm:h-[340px] rounded-full bg-white shadow-sm overflow-hidden mx-auto mt-6">
      {/* SVG clock tick marks */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
        {Array.from({ length: 60 }).map((_, i) => {
          const isMajor = i % 5 === 0;
          const deg = i * 6;
          const rad = ((deg - 90) * Math.PI) / 180;
          const rOuter = 47.5;
          const rInner = isMajor ? 42.5 : 45;
          const x1 = Math.round((50 + Math.cos(rad) * rOuter) * 1000) / 1000;
          const y1 = Math.round((50 + Math.sin(rad) * rOuter) * 1000) / 1000;
          const x2 = Math.round((50 + Math.cos(rad) * rInner) * 1000) / 1000;
          const y2 = Math.round((50 + Math.sin(rad) * rInner) * 1000) / 1000;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#000"
              strokeWidth={isMajor ? 0.9 : 0.4}
            />
          );
        })}
      </svg>

      {/* Tumbling pastel shapes canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />

      {/* Clock hands */}
      <div
        className="absolute bottom-1/2 left-1/2 w-[7px] rounded-full bg-black origin-bottom"
        style={{ height: "26%", transform: `translateX(-50%) rotate(${angles.h}deg)` }}
      />
      <div
        className="absolute bottom-1/2 left-1/2 w-[5.5px] rounded-full bg-black origin-bottom"
        style={{ height: "35%", transform: `translateX(-50%) rotate(${angles.m}deg)` }}
      />
      <div
        className="absolute bottom-1/2 left-1/2 w-[3px] rounded-full bg-[#fa8e66] origin-bottom"
        style={{ height: "43%", transform: `translateX(-50%) rotate(${angles.s}deg)` }}
      />
      <div className="absolute left-1/2 top-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#fa8e66] bg-black" />
    </div>
  );
}

/** Bottom sky-blue pixelated halftone canvas with sitting freelancer silhouette (matches step_52_shot_8.png) */
function PixelFreelancerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const w = canvas.clientWidth || 1440;
      const h = canvas.clientHeight || 760;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);

      const cell = 10;
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);

      // Bitmap silhouette of seated person in office chair (normalized grid)
      const silhouette = [
        "........XXXX........",
        ".......XXXXXX.......",
        ".......XXPPPX.......",
        ".......XPPPPX.......",
        ".......XPPPPX.......",
        "........XPPX........",
        "........XXXX........",
        ".....XXXXXXXXX......",
        "....XXXXXXXXXXX.....",
        "...XXXXXXXXXXXXX....",
        "...XXXXXXXXXXXXX....",
        "...XXXXXXXXXXXXX....",
        "...XXPPXXXXXXXXX....",
        "...XXXPPXXXXXXXX....",
        "...XXXXPPXXXXXXX....",
        "...XXXXXPPXXXXXX....",
        "...XXXXXXPPXXXXX....",
        "...XXXXXXXPPPXXXX...",
        "...XXXXXXXXPPPXXX...",
        "...XXXXXXXXXXXXXX...",
        "...XXXXXXXXXXXXXX...",
        "...XXXXXXXXXXXXXX...",
        "....XXXXXXXXXXXXX...",
        "....XXXXXXXXXXXXX...",
        "....XXXXXXX.XXXXX...",
        "...........XX..XX...",
        "...........XX..XX...",
        "...........XX..XX...",
        "...........XX..XX...",
        "...........XX..XX...",
        ".......XXXXXXXXXX...",
        ".....XXXXPPX..XXPP..",
        "....XX...PPX...XXPP.",
        "....X...PPP.....PPP.",
        "........X...........",
      ];

      const silH = silhouette.length;
      const silW = silhouette[0].length;
      const scale = Math.max(1, Math.floor(Math.min(rows * 0.86 / silH, cols * 0.42 / silW)));
      const startCol = Math.floor((cols - silW * scale) / 2);
      const startRow = Math.floor((rows - silH * scale) * 0.56);

      // Sky-blue pixelated halftone background
      ctx.fillStyle = "#c8e8fa";
      ctx.fillRect(0, 0, w, h);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          // Soft fade out at top edge to blend with #f0f0f0 outro text
          const topFade = r / 18;
          const seed = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
          const rand = seed - Math.floor(seed);

          if (r < 18 && rand > topFade * 0.92) {
            ctx.fillStyle = "#f0f0f0";
            ctx.fillRect(c * cell, r * cell, cell, cell);
            continue;
          }

          // Sky-blue micro checker halftone texture
          ctx.fillStyle = rand > 0.42 ? "#9fcbed" : rand > 0.2 ? "#b4d9f5" : "#d9effc";
          ctx.fillRect(c * cell + 0.5, r * cell + 0.5, cell - 1, cell - 1);

          // Overlay sitting freelancer pixel sprite
          const sr = Math.floor((r - startRow) / scale);
          const sc = Math.floor((c - startCol) / scale);
          if (sr >= 0 && sr < silH && sc >= 0 && sc < silW) {
            const ch = silhouette[sr][sc];
            if (ch === "X") {
              ctx.fillStyle = "#7f9d80";
              ctx.fillRect(c * cell, r * cell, cell - 0.5, cell - 0.5);
              // White plus dither glyph matching step_52_shot_8.png
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(c * cell + cell * 0.4, r * cell + 1.5, cell * 0.2, cell - 3.5);
              ctx.fillRect(c * cell + 1.5, r * cell + cell * 0.4, cell - 3.5, cell * 0.2);
            } else if (ch === "P") {
              ctx.fillStyle = "#f8be9c";
              ctx.fillRect(c * cell, r * cell, cell, cell);
            }
          }
        }
      }
    };

    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[540px] sm:h-[760px] block"
      aria-label="Pixelated freelancer sitting in an office chair illustration"
    />
  );
}

export function PricingRoadmapWaitlistFaqOutro() {
  const [yearly, setYearly] = useState(true);
  const [roadmapIdx, setRoadmapIdx] = useState(1);
  const [openFaq, setOpenFaq] = useState<string | null>("faq-bot");

  return (
    <>
      {/* ─── Section 9: Pricing (#pricing) ─── */}
      <section id="pricing" className="relative bg-[#f0f0f0] lp-grid-lines py-[calc(110*var(--lp-s))]">
        <div className="lp-container">
          <div className="text-center space-y-6 mb-[calc(44*var(--lp-s))]">
            <h2 className="lp-h2 text-black">
              One Plan.<br />Everything included.
            </h2>

            {/* Billing toggle matching step_77_shot_1_pricing_yearly_1440.png */}
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => setYearly(false)}
                className={`text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] transition cursor-pointer ${
                  !yearly ? "text-black" : "text-black/45 hover:text-black/75"
                }`}
              >
                Monthly
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={yearly}
                aria-label="Toggle yearly billing"
                onClick={() => setYearly((y) => !y)}
                className="relative w-[64px] h-[30px] rounded-full border border-black/80 bg-[#f0f0f0] p-[3px] transition cursor-pointer"
              >
                <span
                  className="block w-[22px] h-[22px] rounded-full bg-black transition-transform duration-300 ease-out"
                  style={{ transform: yearly ? "translateX(34px)" : "translateX(0px)" }}
                />
              </button>

              <button
                type="button"
                onClick={() => setYearly(true)}
                className={`text-[20px] sm:text-[24px] font-semibold tracking-[-0.02em] transition cursor-pointer ${
                  yearly ? "text-black" : "text-black/45 hover:text-black/75"
                }`}
              >
                Yearly
              </button>

              <span className="font-hand text-[26px] font-bold text-[#547354] -rotate-3">
                Save 17%
              </span>
            </div>
          </div>

          {/* 2-Card Row + Full-Width Black Bar */}
          <div className="mx-auto max-w-[810px] space-y-2.5">
            <div className="grid grid-cols-1 md:grid-cols-2 rounded-[20px] overflow-hidden shadow-[0_20px_60px_-30px_rgba(0,0,0,0.18)]">
              {/* Left peeling sheet card */}
              <div className="lp-pricing-stage min-h-[340px] sm:min-h-[398px]">
                {/* Yearly sky-blue sheet underneath */}
                <div className={`lp-pricing-layer lp-pricing-layer--yearly ${yearly ? "is-active" : ""}`}>
                  <div className="text-[18px] font-semibold tracking-[-0.02em] text-black">
                    Yearly plan
                  </div>
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[96px] sm:text-[120px] font-semibold tracking-[-0.05em] leading-[0.82] text-black">
                        $10
                      </span>
                      <span className="text-[18px] font-semibold text-black">/ month</span>
                    </div>
                    <div className="text-[16px] font-semibold text-black/35 mt-1 pl-[42%]">
                      billed $120 yearly
                    </div>
                  </div>
                </div>

                {/* Monthly lime-green sheet on top (peels off when yearly=true) */}
                <div
                  className={`lp-pricing-layer lp-pricing-layer--monthly bg-[#c4f041] ${
                    yearly ? "is-peeled" : ""
                  }`}
                >
                  <div className="text-[18px] font-semibold tracking-[-0.02em] text-black">
                    Monthly plan
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[96px] sm:text-[120px] font-semibold tracking-[-0.05em] leading-[0.82] text-black">
                      $12
                    </span>
                    <span className="text-[18px] font-semibold text-black">/ month</span>
                  </div>
                </div>
              </div>

              {/* Right white checklist panel */}
              <div className="bg-white p-7 sm:p-9 flex flex-col justify-between gap-6">
                <div className="text-[18px] font-semibold tracking-[-0.02em] text-black">
                  What’s included
                </div>
                <ul className="divide-y divide-black/15 border-t border-black/15">
                  {PRICING_FEATURES.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-3 py-3 text-[14px] font-medium leading-[1.35] text-black"
                    >
                      <span className="w-[6px] h-[6px] bg-black mt-[6px] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom full-width black rounded CTA bar */}
            <Link
              href="/sign-up"
              className="group flex items-center justify-between w-full rounded-[15px] bg-black px-6 py-4 text-white text-[15px] font-semibold hover:bg-[#c4f041] hover:text-black transition-colors duration-300"
            >
              <span>Try it free for 14 days</span>
              <ArrowDiag className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Section 10: Roadmap Wheel (.roadmap) ─── */}
      <section className="relative bg-[#f0f0f0] lp-grid-lines py-[calc(110*var(--lp-s))] overflow-x-clip">
        <div className="lp-container text-center space-y-5 mb-[calc(70*var(--lp-s))]">
          <p className="lp-text-note text-black">The roadmap</p>
          <h2 className="lp-h2 text-black max-w-[14em] mx-auto">
            No fake launch dates. Just the actual plan.
          </h2>
        </div>

        {/* Dashed curved arc backdrop */}
        <div className="relative max-w-[1440px] mx-auto px-4">
          <svg
            viewBox="0 0 1440 200"
            className="hidden md:block absolute top-[140px] left-0 right-0 w-full pointer-events-none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M -60 220 Q 720 -60 1500 220"
              stroke="rgba(0,0,0,0.65)"
              strokeWidth="16"
              strokeDasharray="1.5 11"
            />
          </svg>

          {/* 4-Card Arc Row */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
            {ROADMAP_CARDS.map((card, idx) => {
              const tilt = (idx - roadmapIdx) * 4.5;
              const yOffset = Math.abs(idx - roadmapIdx) * 18;
              return (
                <article
                  key={card.num}
                  onClick={() => setRoadmapIdx(idx)}
                  className="cursor-pointer transition-all duration-500 ease-out"
                  style={{
                    transform: `translateY(${yOffset}px) rotate(${tilt}deg)`,
                  }}
                >
                  {/* Colored cropped giant number header (step_52_shot_3.png) */}
                  <div
                    className="relative h-[190px] rounded-[20px] overflow-hidden p-5 flex flex-col justify-between"
                    style={{ backgroundColor: card.bg }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-8 -right-2 text-[185px] font-bold leading-none tracking-[-0.06em] text-white select-none pointer-events-none"
                    >
                      {card.num}
                    </span>
                    <div className="relative z-10 flex items-center justify-between w-full">
                      <span className="text-[13px] font-semibold tracking-[0.04em] text-white">
                        LOOP
                      </span>
                      <span
                        className="rounded-full bg-white px-3 py-1 font-hand text-[19px] font-bold leading-none shadow-xs"
                        style={{ color: card.bg }}
                      >
                        {card.status}
                      </span>
                    </div>
                  </div>

                  {/* White checklist card underneath */}
                  <div className="rounded-[20px] bg-white p-6 mt-2 shadow-[0_12px_36px_-22px_rgba(0,0,0,0.18)]">
                    <ul className="divide-y divide-black/15">
                      {card.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 py-3 first:pt-0 last:pb-0 text-[13.5px] leading-[1.35] text-black"
                        >
                          <span className="w-[6px] h-[6px] bg-black mt-[6px] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex justify-center gap-3 mt-10">
            <button
              type="button"
              onClick={() => setRoadmapIdx((i) => (i - 1 + 4) % 4)}
              aria-label="Rotate roadmap left"
              className="w-10 h-10 rounded-full border border-black/30 bg-white flex items-center justify-center hover:bg-[#c4f041] transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setRoadmapIdx((i) => (i + 1) % 4)}
              aria-label="Rotate roadmap right"
              className="w-10 h-10 rounded-full border border-black/30 bg-white flex items-center justify-center hover:bg-[#c4f041] transition cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ─── Section 11: Waitlist Counter + Analog Clock ─── */}
      <section className="relative bg-[#f0f0f0] lp-grid-lines py-[calc(80*var(--lp-s))]">
        <div className="lp-container">
          <div className="flex flex-col lg:flex-row items-stretch gap-5">
            {/* Left White Card */}
            <div className="flex-1 rounded-[20px] bg-white p-8 sm:p-10 flex flex-col justify-between gap-14">
              <h2 className="lp-h3 text-black max-w-[10em]">
                Ready for an easier way to work?
              </h2>
              <LoopsiiButton href="/sign-up" size="md">
                Sign up for free
              </LoopsiiButton>
            </div>

            {/* Right Steel-Blue Card with 347 + Clock */}
            <div className="lg:w-[50%] rounded-[20px] bg-[#9ec3d5] p-7 sm:p-10 flex flex-col justify-between overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <span className="lp-counter text-black leading-[0.8]">347</span>
                <div className="pt-2">
                  <div className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-none text-black">
                    freelancers
                  </div>
                  <div className="font-hand text-[26px] font-bold text-black mt-1">
                    already using Loopsii
                  </div>
                </div>
              </div>

              <WaitlistClock />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 12: FAQ (#faq) ─── */}
      <section id="faq" className="relative bg-[#f0f0f0] py-[calc(110*var(--lp-s))]">
        <div className="lp-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-[110px] space-y-4">
              <p className="lp-text-note text-black">FAQ</p>
              <h2 className="lp-h2 text-black max-w-[9em]">
                Good questions, straight answers.
              </h2>
            </div>

            <div className="lg:col-span-7 border-t border-black/20">
              {FAQS.map((item) => {
                const isOpen = openFaq === item.id;
                return (
                  <div key={item.id} id={item.id} className="border-b border-black/20 py-5 sm:py-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-6 text-left cursor-pointer group"
                    >
                      <h3 className="text-[22px] sm:text-[28px] font-semibold tracking-[-0.025em] leading-[1.15] text-black">
                        {item.q}
                      </h3>
                      <span
                        className="shrink-0 w-8 h-8 flex items-center justify-center transition-transform duration-300"
                        style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}
                      >
                        <Plus className="w-6 h-6 stroke-[1.5] text-black" />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="pt-4 pr-8 text-[15px] sm:text-[16px] leading-[1.55] text-black/80 max-w-[44em]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 13 & 14: Outro Staggered Words + Bottom Pixel Freelancer Canvas ─── */}
      <section className="relative bg-[#f0f0f0] pt-[calc(110*var(--lp-s))] overflow-hidden">
        <div className="lp-container relative z-10 -mb-16 sm:-mb-24">
          <div
            className="flex flex-wrap items-baseline justify-between font-medium tracking-[-0.03em] text-black leading-[0.95]"
            style={{ fontSize: "clamp(38px, 6.8vw, 110px)" }}
          >
            <span className="translate-y-6">Shipped</span>
            <span className="-translate-y-2">weekly,</span>
            <span className="-translate-y-12">shaped</span>
            <span className="-translate-y-2">by</span>
            <span className="translate-y-6">you</span>
          </div>
        </div>

        <PixelFreelancerCanvas />
      </section>

      {/* ─── Footer ─── */}
      <footer className="relative bg-[#f0f0f0] border-t border-black/15">
        <div className="lp-container py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <Link
              href="/"
              className="block w-[92px] text-black shrink-0"
              aria-label="Loopsii"
            >
              <LoopsiiWordmark />
            </Link>
            <p className="text-[12.5px] text-black/55">
              © 2026 Loopsii. The all-in-one app for freelancers.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-black/75">
            <a href="#why-loopsii" className="hover:text-black transition">
              Why Loopsii
            </a>
            <a href="#features" className="hover:text-black transition">
              Features
            </a>
            <a href="#pricing" className="hover:text-black transition">
              Pricing
            </a>
            <Link href="/connect" className="hover:text-black transition">
              AI connector
            </Link>
            <Link href="/terms" className="hover:text-black transition">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-black transition">
              Privacy Policy
            </Link>
            <Link href="/login" className="hover:text-black transition">
              Log in
            </Link>
            <Link href="/sign-up" className="font-semibold text-black hover:opacity-70 transition">
              Sign up for free
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
