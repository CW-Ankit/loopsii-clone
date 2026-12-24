"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Sparkles,
} from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Anna",
    role: "Brand Designer",
    avatar: "/testimonials/anna.webp",
    quote:
      "Replaced four separate subscriptions in one afternoon. Client portals alone saved me hours of Slack back-and-forth.",
  },
  {
    name: "Andres",
    role: "Full-Stack Freelancer",
    avatar: "/testimonials/andres.webp",
    quote:
      "No awkward meeting bot joining client calls. I just finish the call, review the action items, and send the recap.",
  },
  {
    name: "Isabel",
    role: "Product Designer",
    avatar: "/testimonials/isabel.webp",
    quote:
      "Having my proposals, Gantt timeline, and invoices all know about the same project finally feels calm.",
  },
  {
    name: "Marina",
    role: "Webflow Developer",
    avatar: "/testimonials/marina.webp",
    quote:
      "The Claude MCP connector is wild — I ask what we agreed on Tuesday's call right inside my editor.",
  },
  {
    name: "Nika",
    role: "UX Consultant",
    avatar: "/testimonials/nika.webp",
    quote:
      "Simple enough to use every day, structured enough that extra scope requests actually get billed.",
  },
];

const FAQS = [
  {
    q: "Does Loopsii add a bot to my client calls?",
    a: "No. Loopsii records directly on your own computer so your client sees just you — no mystery guest called 'Notetaker' in the corner.",
  },
  {
    q: "Do I need a Mac to use Loopsii?",
    a: "No. Everything runs in any browser! Call/screen recording and system dictation use the desktop app on Mac or Windows, and in this prototype you can also record straight in the browser.",
  },
  {
    q: "How much does Loopsii cost?",
    a: "$12 a month, or $10/month billed $120 yearly (save 17%). One plan with everything included and a 14-day free trial with no card needed.",
  },
  {
    q: "Can I use Loopsii with Claude or ChatGPT?",
    a: "Yes — and with Claude Code, Codex, Cursor, or any MCP client via the /api/mcp connector.",
  },
  {
    q: "Can I dictate instead of typing?",
    a: "Yes! Click the Dictate button in the top bar of the workspace to speak notes or Ask Loopsii commands directly.",
  },
];

const STAGE_CARDS = [
  {
    stage: "Turn a conversation into a project",
    tint: "bg-[#c4f041]/25",
    items: [
      { title: "Clients & projects", desc: "Contacts, notes, status, and history linked.", folder: "/folders/folder-196.svg" },
      { title: "Proposal builder", desc: "Clear scope, pricing, and instant share links.", folder: "/folders/folder-204.svg" },
      { title: "Agreements", desc: "Collect real e-signatures inside the browser.", folder: "/folders/folder-205.svg" },
      { title: "Client portal", desc: "One clean link for approvals, files, and invoices.", folder: "/folders/folder-206.svg" },
    ],
  },
  {
    stage: "Keep every project moving",
    tint: "bg-[#bce6fa]/30",
    items: [
      { title: "Screen recordings", desc: "Record quick walkthroughs with transcripts.", folder: "/folders/folder-207.svg" },
      { title: "Ask Loopsii", desc: "Query your tasks, calls, and finances in plain English.", folder: "/folders/folder-208.svg" },
      { title: "AI Meeting Assistant", desc: "Summaries and action items turned straight into tasks.", folder: "/folders/folder-209.svg" },
      { title: "Gantt timeline & milestones", desc: "Phases, today marker, and milestone sign-offs.", folder: "/folders/folder-196.svg" },
    ],
  },
  {
    stage: "Wrap up, deliver, and get paid",
    tint: "bg-[#f3bd77]/30",
    items: [
      { title: "Time tracking & reports", desc: "Live focus timer, timesheets, and CSV exports.", folder: "/folders/folder-204.svg" },
      { title: "Invoices", desc: "Pull unbilled hours directly into printable PDFs.", folder: "/folders/folder-205.svg" },
      { title: "Deliverables page", desc: "Clients approve or request changes with feedback.", folder: "/folders/folder-206.svg" },
      { title: "Pre-meeting briefs", desc: "Show up knowing open items and invoice status.", folder: "/folders/folder-207.svg" },
    ],
  },
];

export function LandingClient() {
  const [yearly, setYearly] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-16 md:pt-24 md:pb-24 text-center space-y-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#e7e7e2] bg-[#fafaf8] px-3.5 py-1.5 text-xs font-medium text-[#444]">
          <img src="/highlights/icon-spark.svg" alt="" className="h-3.5 w-3.5" />
          The all-in-one app for freelancers
        </div>

        <h1 className="mx-auto max-w-4xl text-5xl md:text-7xl font-semibold tracking-[-0.04em] leading-[1.02] text-black">
          Your clients, calls, tasks and hours —{" "}
          <span className="font-hand font-normal text-[#111] bg-[#c4f041] px-3 py-0.5 rounded-2xl inline-block -rotate-1">
            connected.
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-lg text-[#55554e] leading-relaxed">
          Loopsii helps freelance designers and developers manage their entire workflow
          in one calm workspace. Less to organize, more time to do the work.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#c4f041] px-6 py-3.5 text-sm font-semibold text-black hover:bg-[#d2f555] transition"
          >
            Open Live Workspace <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 rounded-2xl border border-[#e7e7e2] bg-white px-6 py-3.5 text-sm font-semibold text-black hover:border-black transition"
          >
            Preview Client Portal
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-[#66665f]">
          <div className="flex -space-x-2">
            {TESTIMONIALS.slice(0, 4).map((t) => (
              <img
                key={t.name}
                src={t.avatar}
                alt={t.name}
                className="h-7 w-7 rounded-full border-2 border-white object-cover"
              />
            ))}
          </div>
          <span>346 freelancers already using Loopsii · 14-day free trial</span>
        </div>

        {/* Interactive App Preview Mockup */}
        <div className="mx-auto max-w-5xl pt-6">
          <div className="rounded-3xl border border-[#e7e7e2] bg-[#f6f6f4] p-3 md:p-4 shadow-xl text-left">
            <div className="rounded-2xl border border-[#e7e7e2] bg-white overflow-hidden grid md:grid-cols-12">
              <div className="md:col-span-3 border-b md:border-b-0 md:border-r border-[#f0f0eb] p-4 space-y-4 bg-[#fafaf8]">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <img src="/dashboard/logo-mark.svg" alt="" className="h-5 w-5" />
                  Loopsii
                </div>
                <div className="space-y-1.5 text-xs text-[#555]">
                  {[
                    ["/dashboard/icon-home.svg", "Dashboard", true],
                    ["/dashboard/icon-timer.svg", "Time tracking", false],
                    ["/dashboard/icon-blocks.svg", "Projects", false],
                    ["/dashboard/icon-users.svg", "Clients", false],
                  ].map(([icon, label, active]) => (
                    <div
                      key={String(label)}
                      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-medium ${
                        active ? "bg-[#c4f041]/45 text-black" : ""
                      }`}
                    >
                      <img src={String(icon)} alt="" className="h-3.5 w-3.5" />
                      {String(label)}
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-[#9cc423]/50 bg-[#c4f041]/25 p-2.5">
                  <div className="font-mono-code text-sm font-semibold">00:23:14</div>
                  <div className="text-[10px] text-[#444] truncate">
                    Northstar · Pricing matrix
                  </div>
                </div>
              </div>
              <div className="md:col-span-9 p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#c4f041]/30 p-3">
                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <span>Paid</span>
                      <img src="/dashboard/glyph-paid.svg" alt="" className="h-3.5 w-3.5" />
                    </div>
                    <div className="font-mono-code text-xl font-semibold mt-1">$6,000</div>
                  </div>
                  <div className="rounded-xl bg-[#fafaf8] border border-[#e7e7e2] p-3">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#666]">
                      <span>Awaiting</span>
                      <img src="/dashboard/glyph-awaiting.svg" alt="" className="h-3.5 w-3.5" />
                    </div>
                    <div className="font-mono-code text-xl font-semibold mt-1">$3,250</div>
                  </div>
                  <div className="rounded-xl bg-[#fa8e66]/15 border border-[#fa8e66]/40 p-3">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#7b2406]">
                      <span>Overdue</span>
                      <img src="/dashboard/glyph-overdue.svg" alt="" className="h-3.5 w-3.5" />
                    </div>
                    <div className="font-mono-code text-xl font-semibold mt-1">$1,840</div>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#e7e7e2] p-3.5 space-y-2">
                    <div className="text-xs font-semibold flex items-center gap-1.5">
                      <img src="/dashboard/check-on.svg" alt="" className="h-3.5 w-3.5" />
                      Today&apos;s Focus
                    </div>
                    <div className="text-xs text-[#444]">
                      • Design responsive pricing toggle
                    </div>
                    <div className="text-xs text-[#444]">
                      • Send Change Order #01 to Maya
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#8ac8e6]/60 bg-[#bce6fa]/20 p-3.5 space-y-1.5">
                    <div className="text-xs font-semibold flex items-center gap-1.5 text-[#0f3f58]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Pre-Meeting Brief
                    </div>
                    <div className="text-xs text-[#1a435a]">
                      Northstar check-in tomorrow — mention annual toggle savings &amp; ROI scope order.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Loopsii Highlights */}
      <section id="why" className="mx-auto max-w-6xl px-6 py-20 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="font-hand text-2xl text-[#66665f]">
            Everything around your work, handled
          </p>
          <h2 className="text-4xl font-semibold tracking-[-0.03em]">
            Your workflow shouldn&apos;t cost five subscriptions.
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { svg: "/dashboard/invoice-paper.svg", title: "Know where your money stands", desc: "Track billable hours, spot overdue invoices instantly, and compare against monthly goals.", bg: "bg-[#c4f041]/25" },
            { svg: "/highlights/icon-message.svg", title: "Keep clients in the loop", desc: "Share one crisp portal link for approvals, files, timelines, and signed agreements.", bg: "bg-[#bce6fa]/30" },
            { svg: "/dashboard/timer-circle.svg", title: "Zero meeting bots", desc: "Record calls and walkthroughs cleanly without an awkward Notetaker joining the room.", bg: "bg-[#f3bd77]/30" },
            { svg: "/highlights/icon-pencil.svg", title: "Make sure extra work gets counted", desc: "Flag change requests straight from calls and issue one-click approval agreements.", bg: "bg-[#fa8e66]/20" },
            { svg: "/highlights/icon-gear-ask.svg", title: "Put your AI to work", desc: "Built-in Ask Loopsii plus a live MCP endpoint for Claude, ChatGPT, Codex & Cursor.", bg: "bg-[#aac2aa]/30" },
            { svg: "/highlights/icon-mic.svg", title: "Talk instead of typing", desc: "Dictate commands, notes, and recaps hands-free directly from the top bar.", bg: "bg-[#f0f0f0]" },
          ].map((h) => (
            <div
              key={h.title}
              className={`rounded-3xl border border-black/5 p-6 space-y-3 ${h.bg}`}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-xs">
                <img src={h.svg} alt="" className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-semibold tracking-[-0.02em]">{h.title}</h3>
              <p className="text-sm text-[#3d3d37] leading-relaxed">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Stages */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16 space-y-10">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="text-4xl font-semibold tracking-[-0.03em]">
            Everything you need, at every project stage.
          </h2>
          <p className="text-sm text-[#66665f]">
            From first call to final invoice, every piece shares the same context.
          </p>
        </div>

        <div className="space-y-6">
          {STAGE_CARDS.map((stage) => (
            <div
              key={stage.stage}
              className={`rounded-3xl border border-black/5 p-6 md:p-8 space-y-5 ${stage.tint}`}
            >
              <h3 className="text-xl font-semibold tracking-[-0.02em]">
                {stage.stage}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stage.items.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white border border-black/5 p-4 space-y-2"
                  >
                    <img src={item.folder} alt="" className="h-7 w-7" />
                    <div className="text-sm font-semibold">{item.title}</div>
                    <p className="text-xs text-[#66665f] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-6 py-20 space-y-8">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-center">
          Heard from the early ones.
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.slice(0, 3).map((t) => (
            <div
              key={t.name}
              className="rounded-3xl border border-[#e7e7e2] bg-white p-6 space-y-4"
            >
              <p className="text-sm leading-relaxed text-[#333]">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="h-9 w-9 rounded-full object-cover"
                />
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-[#666]">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-4xl px-6 py-16 space-y-8 text-center">
        <div className="space-y-3">
          <h2 className="text-4xl font-semibold tracking-[-0.03em]">
            One Plan. Everything included.
          </h2>
          <div className="inline-flex items-center gap-1 rounded-full border border-[#e7e7e2] bg-[#fafaf8] p-1">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                !yearly ? "bg-black text-white" : "text-[#666]"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                yearly ? "bg-[#c4f041] text-black" : "text-[#666]"
              }`}
            >
              Yearly (Save 17%)
            </button>
          </div>
        </div>

        <div className="rounded-3xl border-2 border-black bg-white p-8 md:p-10 text-left space-y-6 shadow-md max-w-xl mx-auto">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-code text-5xl font-semibold">
              {yearly ? "$10" : "$12"}
            </span>
            <span className="text-sm text-[#666]">
              / month {yearly ? "· billed $120 yearly" : "· billed monthly"}
            </span>
          </div>
          <ul className="space-y-2.5 text-sm text-[#333]">
            {[
              "Unlimited projects, clients & time tracking",
              "Meeting and screen recording with AI summaries",
              "Dictation and Ask Loopsii assistant",
              "Proposals, agreements, e-signatures & client portal",
              "MCP connector for Claude, ChatGPT, Codex & Cursor",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#c4f041]">
                  <Check className="h-3 w-3 text-black" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/sign-up"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#c4f041] py-3.5 text-sm font-semibold text-black hover:bg-[#d2f555]"
          >
            Try it free for 14 days <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Roadmap */}
      <section className="mx-auto max-w-6xl px-6 py-16 space-y-8">
        <div className="space-y-1 text-center">
          <p className="font-hand text-2xl text-[#66665f]">The roadmap</p>
          <h2 className="text-3xl font-semibold tracking-[-0.03em]">
            No fake launch dates. Just the actual plan.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { num: "01", status: "Live", color: "bg-[#c4f041]/30", desc: "Clients, projects, task boards, time tracking, recordings, AI notes & search." },
            { num: "02", status: "Live", color: "bg-[#c4f041]/30", desc: "Client portal, proposals, agreements, e-signatures & Gantt timelines." },
            { num: "03", status: "Up Next", color: "bg-[#fafaf8]", desc: "Income goals, deal pipeline, capacity view & change request tracking." },
            { num: "04", status: "Up Next", color: "bg-[#fafaf8]", desc: "Windows app out of beta, desktop parity & iOS companion." },
          ].map((l) => (
            <div key={l.num} className={`rounded-2xl border border-[#e7e7e2] p-5 space-y-3 ${l.color}`}>
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-semibold">LOOP {l.num}</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold border border-black/10">
                  {l.status}
                </span>
              </div>
              <p className="text-xs text-[#333] leading-relaxed">{l.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 py-16 space-y-6">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-center">
          Good questions, straight answers.
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => (
            <div
              key={item.q}
              className="rounded-2xl border border-[#e7e7e2] bg-white overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold"
              >
                {item.q}
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-sm text-[#555] leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
