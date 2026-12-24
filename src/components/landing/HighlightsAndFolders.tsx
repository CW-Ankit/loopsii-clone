"use client";

import React, { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { LoopsiiButton } from "./LoopsiiSvg";

type HighlightCard = {
  num: string;
  title: string;
  desc: string;
  points: string[];
  bg: string;
  visual: React.ReactNode;
};

const HIGHLIGHTS: HighlightCard[] = [
  {
    num: "1/6",
    title: "Know where your money stands",
    desc: "See what’s paid, invoiced, and still unbilled, and how close you are to your income goal.",
    points: ["Paid & outstanding income", "Income goals", "Project profitability", "Unbilled work"],
    bg: "#9ec3d5",
    visual: (
      <div className="w-[82%] bg-[#f4f4f2] rounded-[20px] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
        <div className="text-[18px] sm:text-[22px] font-medium tracking-[-0.02em] text-black/45 leading-[1.05]">
          Month<br />income
        </div>
        <div className="relative flex items-center justify-center py-2">
          <svg viewBox="0 0 240 130" className="w-full max-w-[260px]">
            <path
              d="M 20 120 A 100 100 0 0 1 220 120"
              fill="none"
              stroke="#e1e1dd"
              strokeWidth="26"
              strokeLinecap="butt"
            />
            <path
              d="M 20 120 A 100 100 0 0 1 135 21"
              fill="none"
              stroke="#c4f041"
              strokeWidth="26"
              strokeLinecap="butt"
              className="transition-all duration-1000"
            />
            <path
              d="M 135 21 A 100 100 0 0 1 182 44"
              fill="none"
              stroke="#bce6fa"
              strokeWidth="26"
              strokeLinecap="butt"
            />
            <text x="120" y="92" textAnchor="middle" className="fill-black text-[34px] font-bold">
              $7,420
            </text>
            <text x="120" y="110" textAnchor="middle" className="fill-black/45 text-[9px] font-medium">
              74% of $10,000 goal
            </text>
          </svg>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[9px] bg-white rounded-lg px-2.5 py-2 border border-black/5">
          <span className="inline-flex items-center gap-1"><i className="w-2 h-2 rounded-[2px] bg-[#c4f041]" />Paid $5.2k</span>
          <span className="inline-flex items-center gap-1"><i className="w-2 h-2 rounded-[2px] bg-[#bce6fa]" />Invoiced $2.2k</span>
          <span className="inline-flex items-center gap-1"><i className="w-2 h-2 rounded-[2px] bg-[#f3bd77]" />Unbilled $0.8k</span>
          <span className="inline-flex items-center gap-1 text-black/45">Gap $1.8k</span>
        </div>
      </div>
    ),
  },
  {
    num: "2/6",
    title: "Keep clients in the loop",
    desc: "Give clients one place to follow progress, review deliverables, and share feedback.",
    points: ["Project progress", "Deliverables & files", "Feedback & approvals", "Shared project updates"],
    bg: "#c4f041",
    visual: (
      <div className="w-[82%] bg-[#f4f4f2] rounded-[20px] p-5 sm:p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-semibold text-black">Client portal</span>
          <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold border border-black/10">
            Live link
          </span>
        </div>
        {[
          { label: "Brand direction v2", status: "Approved", bg: "#c4f041" },
          { label: "Homepage prototype", status: "In review", bg: "#bce6fa" },
          { label: "Design tokens handoff", status: "Up next", bg: "#e8e8e4" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between bg-white rounded-xl px-3.5 py-3 border border-black/6 shadow-xs"
          >
            <span className="flex items-center gap-2.5 text-[12px] font-medium text-black">
              <span className="w-4 h-4 rounded-full border border-black/20 flex items-center justify-center bg-[#f8f8f5]">
                {item.status === "Approved" && <Check className="w-2.5 h-2.5 text-black" />}
              </span>
              {item.label}
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-black"
              style={{ backgroundColor: item.bg }}
            >
              {item.status}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    num: "3/6",
    title: "Know when you can take on more",
    desc: "See your projects and availability together, so you can spot overlaps and plan ahead.",
    points: ["Project schedules", "Workload & availability", "Timeline overlaps", "Future capacity"],
    bg: "#fa8e66",
    visual: (
      <div className="w-[84%] bg-[#f4f4f2] rounded-[20px] p-5 sm:p-6 shadow-sm overflow-hidden space-y-3">
        <div className="flex items-center justify-between text-[12px] font-semibold text-black/60">
          <span>Timeline</span>
          <span className="font-hand text-[16px] text-[#fa8e66]">Today</span>
        </div>
        <div className="relative space-y-2.5 py-2 overflow-hidden">
          <div className="absolute top-0 bottom-0 left-[44%] w-[1.5px] bg-[#fa8e66] z-10" />
          {[
            { name: "Northwind DS", left: "4%", width: "52%", bg: "#c4f041" },
            { name: "Harbor booking", left: "26%", width: "58%", bg: "#bce6fa" },
            { name: "Pixelbrew brand", left: "50%", width: "44%", bg: "#f3bd77" },
            { name: "Kite app audit", left: "12%", width: "36%", bg: "#aac2aa" },
          ].map((bar) => (
            <div key={bar.name} className="relative h-8 rounded-lg bg-black/5">
              <div
                className="absolute top-1 bottom-1 rounded-md px-2.5 flex items-center text-[10px] font-semibold text-black whitespace-nowrap overflow-hidden"
                style={{ left: bar.left, width: bar.width, backgroundColor: bar.bg }}
              >
                {bar.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    num: "4/6",
    title: "Make sure extra work gets counted",
    desc: "Capture change requests as they happen and know what’s included in scope, and what should be billed.",
    points: ["Change requests", "Included vs billable work", "Scope history", "Extra work tracking"],
    bg: "#aac2aa",
    visual: (
      <div className="w-[82%] space-y-2.5">
        {[
          { title: "Add dark mode tokens", badge: "Billable · +$650", bg: "#c4f041" },
          { title: "Extra pricing comparison tab", badge: "Billable · +$420", bg: "#f3bd77" },
          { title: "Minor typo update on hero", badge: "Included", bg: "#e8e8e4" },
        ].map((req, idx) => (
          <div
            key={req.title}
            className="bg-white rounded-[16px] px-4 py-3.5 shadow-sm border border-black/6 flex items-center justify-between gap-2 lp-float-slow"
            style={{ animationDelay: `${idx * 0.5}s` }}
          >
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-black truncate">{req.title}</div>
              <div className="text-[10px] text-black/45">Flagged from client call</div>
            </div>
            <span
              className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold text-black"
              style={{ backgroundColor: req.bg }}
            >
              {req.badge}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    num: "5/6",
    title: "Put your AI to work",
    desc: "Connect Claude, Codex, or any AI agent to your workspace. Your meetings, tasks, and hours — readable by the tools you already think with.",
    points: ["Meetings & transcripts", "Tasks, time & clients", "MCP server", "CLI for scripts & agents"],
    bg: "#f3bd77",
    visual: (
      <div className="w-[82%] bg-[#f4f4f2] rounded-[20px] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-black/50">
          <span className="w-2 h-2 rounded-full bg-[#c4f041]" />
          Claude · Loopsii MCP
        </div>
        <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-black text-white px-3.5 py-2 text-[11.5px] leading-snug">
          What did we agree to change on Tuesday’s Northwind call?
        </div>
        <div className="mr-auto max-w-[90%] rounded-2xl rounded-bl-sm bg-white border border-black/6 px-3.5 py-2.5 text-[11.5px] text-black leading-snug space-y-1">
          <p className="font-semibold">From Design system kickoff (38 min):</p>
          <p className="text-black/75">• Move pricing matrix to annual default</p>
          <p className="text-black/75">• Added 4 hrs to Change Order #01</p>
        </div>
      </div>
    ),
  },
  {
    num: "6/6",
    title: "Talk instead of typing",
    desc: "Hold a key and dictate emails, briefs, and prompts in any app on your Mac or PC, minus the ums and uhs.",
    points: [
      "Works wherever you can type",
      "Your clients’ names, spelled right",
      "Emails laid out like emails",
      "Hands-free mode for long dictation",
    ],
    bg: "#bce6fa",
    visual: (
      <div className="w-[82%] bg-[#efefef] rounded-[20px] p-5 sm:p-6 shadow-sm flex flex-col items-center gap-4">
        <div className="self-start text-[18px] font-medium text-black/45">Dictation</div>
        <div className="w-full bg-white rounded-[14px] border border-black/6 p-4 min-h-[115px] space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-[10.5px] text-black/45 border-b border-black/6 pb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#bce6fa]" />
            Mail · Re: Pricing page
          </div>
          <p className="text-[12px] text-black/80 leading-relaxed">
            Hi Maya, I wrapped up the updated pricing layout and shared it in your client portal. Let me know if Thursday works to review
            <span className="inline-block w-[1.5px] h-3.5 bg-black ml-0.5 align-middle lp-blink" />
          </p>
        </div>
        {/* Floating dictation bar matching step_45_shot_2.png */}
        <div className="inline-flex items-center gap-3 rounded-full bg-white px-2.5 py-2 shadow-md border border-black/8">
          <span className="w-7 h-7 rounded-full bg-[#f2f2ef] flex items-center justify-center text-black/70">
            <X className="w-3.5 h-3.5" />
          </span>
          <div className="flex items-center gap-[3px] h-4 px-1">
            {[40, 75, 100, 55, 85].map((h, i) => (
              <span
                key={i}
                className="w-[2.5px] rounded-full bg-black lp-wave-bar"
                style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
          <span className="w-7 h-7 rounded-full bg-[#c4f041] flex items-center justify-center text-black">
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </span>
        </div>
      </div>
    ),
  },
];

const FOLDER_STACK = [
  { svg: "/folders/folder-207.svg", align: "right" as const, offset: 0 },
  { svg: "/folders/folder-205.svg", align: "center" as const, offset: 1 },
  { svg: "/folders/folder-206.svg", align: "left" as const, offset: 2 },
  { svg: "/folders/folder-204.svg", align: "right" as const, offset: 3 },
  { svg: "/folders/folder-208.svg", align: "center" as const, offset: 4 },
  { svg: "/folders/folder-209.svg", align: "left" as const, offset: 5 },
  { svg: "/folders/folder-196.svg", align: "right" as const, offset: 6 },
  { svg: "/folders/folder-205.svg", align: "center" as const, offset: 7 },
  { svg: "/folders/folder-206.svg", align: "left" as const, offset: 8 },
  { svg: "/folders/folder-204.svg", align: "right" as const, offset: 9 },
];

export function HighlightsAndFolders() {
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById("folders-band");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const prog = Math.max(-1, Math.min(1, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
      setShift(prog * 36);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* ─── Section 5: Highlights (6 Sticky Stacked Split Cards) ─── */}
      <section className="relative bg-[#f0f0f0] py-[calc(110*var(--lp-s))]">
        <div className="lp-container">
          <div className="text-center mb-[calc(64*var(--lp-s))]">
            <h2 className="lp-h2 text-black max-w-[11em] mx-auto">
              Everything around your work, handled
            </h2>
          </div>

          <div className="mx-auto max-w-[1148px] space-y-8 md:space-y-16">
            {HIGHLIGHTS.map((card, i) => (
              <div
                key={card.num}
                className="md:sticky flex flex-col md:flex-row items-stretch rounded-[32px] md:rounded-[45px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.06)] overflow-hidden min-h-[430px]"
                style={{ top: `calc(88px + ${i * 10}px)` }}
              >
                {/* Left White Panel */}
                <div className="flex-1 p-7 sm:p-10 md:p-12 flex flex-col justify-between gap-8">
                  <div className="space-y-4">
                    <div className="font-hand text-[24px] font-bold text-black">
                      {card.num}
                    </div>
                    <h3 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-[1.06] text-black">
                      {card.title}
                    </h3>
                    <p className="text-[15px] sm:text-[16px] font-medium text-black/80 leading-[1.45] max-w-[34em]">
                      {card.desc}
                    </p>
                  </div>

                  <ul className="divide-y divide-black/15 border-t border-black/15">
                    {card.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-center gap-3 py-2.5 text-[14px] font-medium text-black"
                      >
                        <span className="w-[6px] h-[6px] bg-black shrink-0" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right Colored Media Panel */}
                <div
                  className="md:w-[49%] shrink-0 flex items-center justify-center p-7 sm:p-10 overflow-hidden"
                  style={{ backgroundColor: card.bg }}
                >
                  {card.visual}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 6: Folders (Go back to doing the work) ─── */}
      <section id="folders-band" className="relative bg-[#f0f0f0] lp-grid-lines py-[calc(80*var(--lp-s))]">
        <div className="lp-container">
          <div className="flex flex-col lg:flex-row items-stretch gap-5">
            {/* Left White Card */}
            <div className="flex-1 rounded-[20px] bg-white p-8 sm:p-10 flex flex-col justify-between gap-12">
              <h2 className="lp-h3 text-black max-w-[9em]">
                Go back to doing the work
              </h2>
              <div className="space-y-6 max-w-[360px]">
                <p className="lp-text-lead-semi text-black">
                  Loopsii handles the rest. Set it up once, stop rebuilding your process for every new client.
                </p>
                <LoopsiiButton href="/sign-up" size="md">
                  Sign up for free
                </LoopsiiButton>
              </div>
            </div>

            {/* Right Overlapping Folder Tab Stack (matches step_52_shot_1.png) */}
            <div className="lg:w-[50%] h-[500px] sm:h-[600px] rounded-[20px] bg-white overflow-hidden relative pt-4">
              <div
                className="flex flex-col w-full h-[125%] transition-transform duration-150 ease-out"
                style={{ transform: `translateY(${shift * 0.45}px)` }}
              >
                {FOLDER_STACK.map((folder, i) => (
                  <div
                    key={i}
                    className="relative -mt-8 first:mt-0 w-full shrink-0"
                    style={{ zIndex: i }}
                  >
                    <img
                      src={folder.svg}
                      alt=""
                      className="w-full h-auto block select-none pointer-events-none"
                    />
                    <span
                      className="font-hand text-[22px] sm:text-[26px] font-bold text-black absolute top-[18%] pointer-events-none"
                      style={{
                        left:
                          folder.align === "left"
                            ? "14%"
                            : folder.align === "center"
                            ? "44%"
                            : "76%",
                      }}
                    >
                      Project
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
