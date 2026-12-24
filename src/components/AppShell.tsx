"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Blocks,
  CheckSquare,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Home,
  Inbox,
  LogOut,
  Mic,
  PieChart,
  Play,
  Receipt,
  Search,
  Settings,
  Sparkles,
  Square,
  TrendingUp,
  Users,
  Video,
  Calendar,
  Send,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Globe,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useWorkspace } from "./WorkspaceProvider";
import { cn, formatDuration } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: Home },
      { href: "/tasks", label: "Tasks", icon: CheckSquare },
      { href: "/time", label: "Time", icon: Clock },
      { href: "/reports", label: "Reports", icon: PieChart },
    ],
  },
  {
    label: "Work",
    items: [
      { href: "/clients", label: "Clients", icon: Users },
      { href: "/projects", label: "Projects", icon: Blocks },
      { href: "/meetings", label: "Meetings", icon: Calendar },
      { href: "/recordings", label: "Recordings", icon: Video },
      { href: "/documents", label: "Documents", icon: FileText },
    ],
  },
  {
    label: "Finance & Feed",
    items: [
      { href: "/pipeline", label: "Pipeline", icon: TrendingUp },
      { href: "/capacity", label: "Capacity", icon: PieChart },
      { href: "/invoices", label: "Invoices", icon: Receipt },
      { href: "/income", label: "Income", icon: TrendingUp },
      { href: "/activity", label: "Activity", icon: Activity },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/portal", label: "Client Portal", icon: Globe },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    notify,
    askOpen,
    setAskOpen,
    outboxOpen,
    setOutboxOpen,
    cmdOpen,
    setCmdOpen,
    elapsedSeconds,
    startTimer,
    stopTimer,
  } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [dictating, setDictating] = useState(false);

  const toggleQuickDictation = () => {
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (typeof SpeechRec !== "function") {
      notify("Web Speech API isn't available in this browser", "error");
      return;
    }
    if (dictating) {
      setDictating(false);
      return;
    }
    const rec = new (SpeechRec as new () => {
      lang: string;
      onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
      onend: () => void;
      start: () => void;
    })();
    rec.lang = "en-US";
    setDictating(true);
    notify("Listening... speak your command or note");
    rec.onresult = (ev) => {
      const text = ev.results[0]?.[0]?.transcript ?? "";
      if (text) {
        setAskOpen(true);
        window.dispatchEvent(new CustomEvent("loopsii:dictation", { detail: text }));
      }
    };
    rec.onend = () => setDictating(false);
    rec.start();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const activeProject = state?.activeTimer
    ? state.projects.find((p) => p.id === state.activeTimer?.projectId)
    : null;

  return (
    <div className="flex min-h-screen bg-[#f6f6f4] text-[#111]">
      {/* Sidebar */}
      <aside
        className={cn(
          "no-print sticky top-0 h-screen shrink-0 border-r border-[#e7e7e2] bg-white flex flex-col transition-all duration-200 z-30",
          collapsed ? "w-[68px]" : "w-[244px]"
        )}
      >
        {/* Top brand + collapse */}
        <div className="flex h-14 items-center justify-between px-3.5 border-b border-[#f0f0eb]">
          <BrandMark href="/dashboard" showLabel={!collapsed} size="sm" />
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="rounded-lg p-1.5 text-[#777] hover:bg-[#f2f2ee] hover:text-black"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Search trigger */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-1">
            <button
              onClick={() => setCmdOpen(true)}
              className="flex w-full items-center justify-between rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-xs text-[#66665f] hover:border-[#c5c5c5] transition"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" /> Search...
              </span>
              <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-mono-code border border-[#e7e7e2]">
                ⌘K
              </kbd>
            </button>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-0.5">
              {!collapsed && (
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#94948b]">
                  {group.label}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] font-medium transition",
                      active
                        ? "bg-[#c4f041]/45 text-black"
                        : "text-[#4c4c47] hover:bg-[#f2f2ee] hover:text-black"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0", active && "text-black")} />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom timer widget */}
        {!collapsed && (
          <div className="p-3 space-y-2 border-t border-[#f0f0eb]">
            <div
              className={cn(
                "rounded-xl border p-2.5 transition",
                state?.activeTimer
                  ? "border-[#a8d22b] bg-[#c4f041]/20"
                  : "border-[#e7e7e2] bg-[#fafaf8]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono-code text-[15px] font-semibold leading-none text-black">
                    {formatDuration(elapsedSeconds)}
                  </div>
                  <div className="mt-1 truncate text-[11px] text-[#66665f]">
                    {state?.activeTimer
                      ? `${activeProject?.name ?? "Timer"} · ${state.activeTimer.description}`
                      : "No timer running"}
                  </div>
                </div>
                {state?.activeTimer ? (
                  <button
                    onClick={stopTimer}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-white hover:bg-black/80"
                    title="Stop & save"
                  >
                    <Square className="h-3 w-3 fill-white" />
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      startTimer({
                        projectId: state?.projects[0]?.id ?? "",
                        description: "Focus session",
                      })
                    }
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#c4f041] text-black hover:bg-[#d2f555]"
                    title="Start timer"
                  >
                    <Play className="h-3.5 w-3.5 fill-black" />
                  </button>
                )}
              </div>
            </div>

            {/* User footer */}
            <div className="flex items-center justify-between px-1 pt-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={state?.user.avatarUrl ?? "/testimonials/andres.webp"}
                  alt={state?.user.name ?? "User"}
                  className="h-7 w-7 rounded-full object-cover border border-[#e7e7e2]"
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-black">
                    {state?.user.name}
                  </div>
                  <div className="truncate text-[10px] text-[#777]">
                    {state?.workspace.name}
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Log out"
                className="rounded-lg p-1.5 text-[#777] hover:bg-[#f2f2ee] hover:text-black"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#e7e7e2] bg-white/85 px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f2ee] px-2.5 py-1 text-[11px] font-medium text-[#55554e]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7db300]" />
              {state?.workspace.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleQuickDictation}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                dictating
                  ? "border-[#fa8e66] bg-[#fa8e66]/20 text-black"
                  : "border-[#e7e7e2] bg-white text-[#444] hover:border-black"
              )}
              title="Voice dictation into Ask Loopsii"
            >
              <Mic className="h-3.5 w-3.5" />
              {dictating ? "Listening..." : "Dictate"}
            </button>
            <button
              onClick={() => setOutboxOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3 py-1.5 text-xs font-medium text-[#444] hover:border-black"
              title="In-app Outbox (magic links & sent emails)"
            >
              <Inbox className="h-3.5 w-3.5" />
              Outbox
              {(state?.outboxEmails.length ?? 0) > 0 && (
                <span className="rounded-full bg-[#f3bd77] px-1.5 text-[10px] font-semibold text-black">
                  {state?.outboxEmails.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setAskOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-[#d2f555] transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask Loopsii
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Drawers & Modals */}
      {askOpen && <AskLoopsiiDrawer onClose={() => setAskOpen(false)} />}
      {outboxOpen && <OutboxDrawer onClose={() => setOutboxOpen(false)} />}
      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} />}
    </div>
  );
}

function AskLoopsiiDrawer({ onClose }: { onClose: () => void }) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; text: string; mode?: string }>
  >([
    {
      role: "assistant",
      text: "Hey! Ask me anything about your clients, open tasks, overdue invoices, change requests, or last meeting transcript.",
    },
  ]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setInput(detail);
    };
    window.addEventListener("loopsii:dictation", handler);
    return () => window.removeEventListener("loopsii:dictation", handler);
  }, []);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setBusy(true);
    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data.answer ?? "Sorry, I couldn't answer that right now.",
          mode: data.mode,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-[2px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white border-l border-[#e7e7e2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e7e7e2] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#c4f041]">
              <Sparkles className="h-4 w-4 text-black" />
            </span>
            <div>
              <div className="text-sm font-semibold">Ask Loopsii</div>
              <div className="text-[11px] text-[#66665f]">
                Workspace AI · Gemini free tier + smart fallback
              </div>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-[#f2f2ee]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-line",
                m.role === "user"
                  ? "ml-8 bg-black text-white"
                  : "mr-6 border border-[#e7e7e2] bg-[#fafaf8] text-[#111]"
              )}
            >
              {m.text}
              {m.mode && (
                <div className="mt-1.5 text-[10px] font-mono-code text-[#888]">
                  mode: {m.mode}
                </div>
              )}
            </div>
          ))}
          {busy && (
            <div className="mr-6 rounded-2xl border border-[#e7e7e2] bg-[#fafaf8] px-3.5 py-2.5 text-xs text-[#66665f]">
              Thinking across your workspace...
            </div>
          )}
        </div>

        <div className="border-t border-[#e7e7e2] p-4 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {[
              "Where does my money stand?",
              "What did we agree on the last call?",
              "Any change requests flagged?",
            ].map((q) => (
              <button
                key={q}
                onClick={() => ask(q)}
                className="rounded-full border border-[#e7e7e2] bg-[#fafaf8] px-2.5 py-1 text-[11px] text-[#444] hover:border-black"
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your workspace..."
              className="flex-1 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c4f041] text-black hover:bg-[#d2f555]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function OutboxDrawer({ onClose }: { onClose: () => void }) {
  const { state, notify } = useWorkspace();
  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-[2px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white border-l border-[#e7e7e2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e7e7e2] px-5 py-4">
          <div>
            <div className="text-sm font-semibold">In-App Outbox</div>
            <div className="text-[11px] text-[#66665f]">
              Mocked emails, magic links & share invites (no SMTP required)
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-[#f2f2ee]">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {state?.outboxEmails.map((mail) => (
            <div
              key={mail.id}
              className="rounded-2xl border border-[#e7e7e2] bg-[#fafaf8] p-3.5 space-y-2"
            >
              <div className="text-[11px] font-mono-code text-[#66665f]">
                To: {mail.toEmail}
              </div>
              <div className="text-sm font-semibold text-black">{mail.subject}</div>
              <p className="text-xs text-[#555] leading-relaxed">{mail.body}</p>
              {mail.actionUrl && (
                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={mail.actionUrl}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#c4f041] px-2.5 py-1 text-xs font-semibold text-black"
                  >
                    <ExternalLink className="h-3 w-3" /> Open Link
                  </Link>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `${window.location.origin}${mail.actionUrl}`
                      );
                      notify("Link copied to clipboard", "success");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e7e7e2] bg-white px-2.5 py-1 text-xs font-medium text-[#333]"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const { state } = useWorkspace();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();

  const items = [
    ...NAV_GROUPS.flatMap((g) =>
      g.items.map((i) => ({ label: i.label, kind: "Page", href: i.href }))
    ),
    ...(state?.projects ?? []).map((p) => ({
      label: p.name,
      kind: "Project",
      href: `/projects/${p.slug}`,
    })),
    ...(state?.clients ?? []).map((c) => ({
      label: `${c.name} (${c.company})`,
      kind: "Client",
      href: `/clients/${c.id}`,
    })),
    ...(state?.tasks ?? []).map((t) => ({
      label: t.title,
      kind: "Task",
      href: "/tasks",
    })),
    ...(state?.meetings ?? []).map((m) => ({
      label: m.title,
      kind: "Meeting",
      href: `/meetings/${m.id}`,
    })),
  ].filter((item) => !q || `${item.label} ${item.kind}`.toLowerCase().includes(q));

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/30 pt-24 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#e7e7e2] bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[#e7e7e2] px-4 py-3">
          <Search className="h-4 w-4 text-[#888]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to project, client, task, meeting, or page..."
            className="flex-1 text-sm outline-none"
          />
          <button onClick={onClose} className="text-xs text-[#888]">
            Esc
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {items.slice(0, 14).map((item, idx) => (
            <button
              key={`${item.href}-${idx}`}
              onClick={() => {
                router.push(item.href);
                onClose();
              }}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-[#f2f2ee]"
            >
              <span className="truncate font-medium text-black">{item.label}</span>
              <span className="rounded-md bg-[#f0f0f0] px-2 py-0.5 text-[10px] font-medium text-[#666]">
                {item.kind}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
