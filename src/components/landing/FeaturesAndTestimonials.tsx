"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FeatureGeoIcon } from "./LoopsiiSvg";

type FeatureItem = {
  title: string;
  desc: string;
  bg: string;
  icon: string;
  upNext?: boolean;
};

const FEATURE_STAGES: { phase: string; heading: string; items: FeatureItem[] }[] = [
  {
    phase: "NEGOTIATION",
    heading: "Turn a conversation into a project",
    items: [
      { title: "Clients & projects", desc: "Every client and project, organized by stage.", bg: "#c4f041", icon: "clients" },
      { title: "Proposal builder", desc: "Proposals with line-item estimates, built from templates.", bg: "#bce6fa", icon: "proposal" },
      { title: "Agreements", desc: "Contracts clients sign in the browser, with an audit trail.", bg: "#f3bd77", icon: "agreements" },
      { title: "Client portal", desc: "One place where clients follow progress and approve work.", bg: "#aac2aa", icon: "portal" },
    ],
  },
  {
    phase: "WORKING",
    heading: "Keep every project moving",
    items: [
      { title: "Screen recordings", desc: "Loom-style recordings with a link, transcript and summary.", bg: "#e0f661", icon: "recordings" },
      { title: "Ask Loopsii", desc: "Answers from every call, doc and project.", bg: "#bce6fa", icon: "ask" },
      { title: "AI Meeting Assistant", desc: "Records any call, no bot. Then notes and suggested tasks.", bg: "#aac2aa", icon: "meeting" },
      { title: "Time tracking", desc: "Timer and timesheets, tied to projects and tasks.", bg: "#bce6fa", icon: "timer" },
      { title: "Gantt timeline & milestones", desc: "Visual schedule sized for solo work, not 50-person teams.", bg: "#fa8e66", icon: "gantt" },
      { title: "Dictation", desc: "Hold a key, talk, and clean text appears in any app on your Mac or PC.", bg: "#c4f041", icon: "dictation" },
      { title: "Change requests", desc: "Every extra request logged, scoped and billable.", bg: "#f3bd77", icon: "changes", upNext: true },
    ],
  },
  {
    phase: "CLOSURE",
    heading: "Wrap up, deliver, and get paid",
    items: [
      { title: "Time reports", desc: "Summary and detailed reports, exported to PDF or CSV.", bg: "#fa8e66", icon: "reports" },
      { title: "Invoices", desc: "Invoices from tracked time, exported as PDF.", bg: "#9ec3d5", icon: "invoices" },
      { title: "Deliverables page", desc: "Final files with versions, shared in the client portal.", bg: "#aac2aa", icon: "deliverables" },
    ],
  },
  {
    phase: "PLANNING",
    heading: "Know what's coming next",
    items: [
      { title: "Pre-meeting briefs", desc: "A recap of past calls and open tasks before each meeting.", bg: "#9ec3d5", icon: "briefs" },
      { title: "Pipeline", desc: "Deals by stage, with the odds of closing.", bg: "#c4f041", icon: "pipeline", upNext: true },
      { title: "Income goals", desc: "Paid, awaiting and pipeline income against a monthly goal.", bg: "#fa8e66", icon: "goals", upNext: true },
      { title: "Capacity check", desc: "Hours booked against hours available, week by week.", bg: "#bce6fa", icon: "capacity", upNext: true },
    ],
  },
];

const TESTIMONIALS = [
  {
    name: "Isabel Moranta",
    role: "Design director",
    avatar: "/testimonials/isabel.webp",
    headline: "Organized and on track.",
    body: "As a creative working on multiple projects at once, Loopsii has been super helpful for keeping everything organized and on track. It’s intuitive, easy to use, and makes managing the day-to-day so much easier. Love having everything in one place. Definitely recommend giving it a try.",
  },
  {
    name: "Marina Matijaca",
    role: "Creative director",
    avatar: "/testimonials/marina.webp",
    headline: "For the money I’m paying… it’s a steal.",
    body: "I send clients a Loopsii recording instead of another call, and they leave comments right on it. I tell Claude to tell Loopsii what to do, my favorite kind of admin. All for less than one coffee in SF. I checked, mine was $12.75.",
  },
  {
    name: "Andres Vlaeminck",
    role: "AI developer",
    avatar: "/testimonials/andres.webp",
    headline: "This one stays.",
    body: "I didn’t expect to get attached to a project tool. My hours turn into invoices, my tasks sit next to the code I write in Cursor, and admin now takes about 10 minutes a week. More time for actual work.",
  },
  {
    name: "Nika Korobchuk",
    role: "Product designer",
    avatar: "/testimonials/nika.webp",
    headline: "No more 2-hour calls.",
    body: "Kudos to Loopsii for how easy it is to make an invoice. I send mine at the end of the month and it takes a couple of minutes. And screen recordings help so much with communication, so nobody has to sit through 2-hour calls.",
  },
  {
    name: "Anna Sakharnatska",
    role: "Product manager",
    avatar: "/testimonials/anna.webp",
    headline: "One tab instead of twenty.",
    body: "I work with several teams at once, each with its own workspace, task board and tools, so I used to juggle a million tabs. With Loopsii it’s all in one place. My favorite part is the meeting assistant. The notes are super accurate, and I can literally listen back to the moment a task came up in the call.",
  },
];

export function FeaturesAndTestimonials() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    for (const t of TESTIMONIALS) {
      const img = new Image();
      img.src = t.avatar;
    }
  }, []);

  const prev = () => setActiveIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => setActiveIdx((i) => (i + 1) % TESTIMONIALS.length);

  const current = TESTIMONIALS[activeIdx];
  const prevItem = TESTIMONIALS[(activeIdx - 1 + TESTIMONIALS.length) % TESTIMONIALS.length];
  const nextItem = TESTIMONIALS[(activeIdx + 1) % TESTIMONIALS.length];

  return (
    <>
      {/* ─── Section 7: Features (#features) ─── */}
      <section id="features" className="relative bg-[#f0f0f0] pt-[calc(110*var(--lp-s))] pb-[calc(120*var(--lp-s))]">
        <div className="lp-container">
          <div className="text-center space-y-[calc(18*var(--lp-s))] mb-[calc(90*var(--lp-s))]">
            <p className="lp-text-note text-black">What&apos;s included</p>
            <h2 className="lp-h2 text-black max-w-[14em] mx-auto">
              Everything you need, at every project stage.
            </h2>
          </div>

          <div className="space-y-20 md:space-y-28">
            {FEATURE_STAGES.map((stage) => (
              <div key={stage.phase} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Sticky left stage header */}
                <div className="lg:col-span-4 lg:sticky lg:top-[110px] space-y-4">
                  <span className="inline-flex items-center rounded-full border border-black/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.04em] text-black">
                    {stage.phase}
                  </span>
                  <h3 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] leading-[1.08] text-black max-w-[9em]">
                    {stage.heading}
                  </h3>
                </div>

                {/* Right 3-col pastel card grid with bold geometric black icons */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stage.items.map((item) => (
                    <div
                      key={item.title}
                      className="lp-feat-card group relative rounded-[16px] p-5 aspect-[1/1.05] flex flex-col justify-between overflow-hidden"
                      style={{ backgroundColor: item.bg }}
                    >
                      <div>
                        <h4 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-[1.1] text-black">
                          {item.title}
                        </h4>
                        {item.upNext && (
                          <div className="font-hand text-[19px] font-bold text-black/85 mt-0.5">
                            Up next
                          </div>
                        )}
                        <p className="text-[12.5px] leading-[1.35] text-black/75 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          {item.desc}
                        </p>
                      </div>

                      <div className="w-[62%] h-[42%] text-black self-start">
                        <FeatureGeoIcon name={item.icon} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 8: Testimonials (#testimonials) ─── */}
      <section id="testimonials" className="relative bg-[#f0f0f0] py-[calc(90*var(--lp-s))] overflow-hidden">
        <div className="lp-container mb-[calc(50*var(--lp-s))] text-center">
          <h2 className="lp-h2 text-black">Heard from the early ones.</h2>
        </div>

        {/* Hairline framed carousel matching loopsii.com */}
        <div className="relative border-t border-b border-black/18">
          {/* Vertical frame lines */}
          <div className="hidden md:block absolute top-0 bottom-0 left-[29%] w-px bg-black/18 pointer-events-none" />
          <div className="hidden md:block absolute top-0 bottom-0 right-[29%] w-px bg-black/18 pointer-events-none" />
          <span className="hidden md:block lp-dot" style={{ left: "29%", top: 0 }} />
          <span className="hidden md:block lp-dot" style={{ left: "71%", top: 0 }} />
          <span className="hidden md:block lp-dot" style={{ left: "29%", top: "100%" }} />
          <span className="hidden md:block lp-dot" style={{ left: "71%", top: "100%" }} />

          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch min-h-[380px]">
            {/* Left muted wireframe slide */}
            <button
              type="button"
              onClick={prev}
              className="hidden md:flex md:col-span-3 flex-col justify-between p-8 text-left opacity-35 hover:opacity-65 transition cursor-pointer"
              aria-label={`View testimonial from ${prevItem.name}`}
            >
              <div className="flex items-center gap-3">
                <img src={prevItem.avatar} alt="" loading="eager" decoding="async" className="w-10 h-10 rounded-full object-cover grayscale" />
                <div>
                  <div className="text-[13px] font-semibold">{prevItem.name}</div>
                  <div className="text-[11px]">{prevItem.role}</div>
                </div>
              </div>
              <div className="text-[20px] font-semibold tracking-[-0.02em] leading-snug">
                {prevItem.headline}
              </div>
            </button>

            {/* Center active pink-grid paper plate */}
            <div className="md:col-span-6 p-7 sm:p-10 bg-white lp-grid-lines flex flex-col justify-between gap-8 relative">
              <div className="flex items-center gap-3.5">
                <img
                  src={current.avatar}
                  alt={current.name}
                  loading="eager"
                  decoding="async"
                  className="w-12 h-12 rounded-full object-cover border border-black/10"
                />
                <div>
                  <div className="text-[15px] font-semibold tracking-[-0.02em] text-black">
                    {current.name}
                  </div>
                  <div className="text-[12.5px] text-black/60">{current.role}</div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.08] text-black">
                  {current.headline}
                </h3>
                <p className="text-[15px] sm:text-[16px] leading-[1.5] text-black/80">
                  &ldquo;{current.body}&rdquo;
                </p>
              </div>
            </div>

            {/* Right muted wireframe slide */}
            <button
              type="button"
              onClick={next}
              className="hidden md:flex md:col-span-3 flex-col justify-between p-8 text-left opacity-35 hover:opacity-65 transition cursor-pointer"
              aria-label={`View testimonial from ${nextItem.name}`}
            >
              <div className="flex items-center gap-3">
                <img src={nextItem.avatar} alt="" loading="eager" decoding="async" className="w-10 h-10 rounded-full object-cover grayscale" />
                <div>
                  <div className="text-[13px] font-semibold">{nextItem.name}</div>
                  <div className="text-[11px]">{nextItem.role}</div>
                </div>
              </div>
              <div className="text-[20px] font-semibold tracking-[-0.02em] leading-snug">
                {nextItem.headline}
              </div>
            </button>
          </div>
        </div>

        {/* Tilted oval prev/next arrow buttons & numeric index */}
        <div className="lp-container mt-8 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonial"
            className="w-12 h-9 rounded-full border border-black flex items-center justify-center -rotate-6 hover:bg-[#c4f041] hover:rotate-0 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 font-mono-code text-[12px]">
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`transition cursor-pointer ${
                  idx === activeIdx ? "text-black font-semibold" : "text-black/30 hover:text-black/60"
                }`}
              >
                {String(idx + 1).padStart(2, "0")}
              </button>
            ))}
            <span className="text-black/35 pl-2">
              {String(activeIdx + 1).padStart(2, "0")}/05
            </span>
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next testimonial"
            className="w-12 h-9 rounded-full border border-black flex items-center justify-center rotate-6 hover:bg-[#c4f041] hover:rotate-0 transition cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </>
  );
}
