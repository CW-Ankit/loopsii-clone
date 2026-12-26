"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Blocks,
  Bug,
  CheckSquare,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Gift,
  Home,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Mic,
  Monitor,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  Play,
  Plus,
  Receipt,
  Search,
  Send,
  Settings,
  Square,
  SunMoon,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react";
import { BrandMark, LoopGlyph } from "./BrandMark";
import { useWorkspace, type ThemePreference } from "./WorkspaceProvider";
import { cn, formatDuration, initials } from "@/lib/utils";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/activity", label: "Activity", icon: Clock },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/projects", label: "Projects", icon: Blocks },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/recordings", label: "Recordings", icon: Video },
  { href: "/documents", label: "Documents", icon: FileText },
];

const SETTINGS_LABELS: Record<string, string> = {
  account: "Account",
  personalization: "Personalization",
  calendars: "Connections",
  workspace: "Workspace",
  business: "Business details",
  billing: "Billing",
  import: "Import",
  glossary: "Glossary",
  notifications: "Notifications",
  api: "API",
  apps: "Apps & extensions",
};

function getBreadcrumb(pathname: string): { label: string; sub?: string } {
  if (pathname === "/dashboard" || pathname === "/") return { label: "Home" };
  if (pathname.startsWith("/settings")) {
    const seg = pathname.split("/")[2] ?? "account";
    return { label: "Settings", sub: SETTINGS_LABELS[seg] ?? seg };
  }
  if (pathname.startsWith("/activity")) return { label: "Activity" };
  if (pathname.startsWith("/tasks")) return { label: "Tasks" };
  if (pathname.startsWith("/projects")) return { label: "Projects" };
  if (pathname.startsWith("/clients")) return { label: "Clients" };
  if (pathname.startsWith("/recordings")) return { label: "Recordings" };
  if (pathname.startsWith("/documents")) return { label: "Documents" };
  if (pathname.startsWith("/reports")) return { label: "Reports" };
  if (pathname.startsWith("/income")) return { label: "Income" };
  if (pathname.startsWith("/invoices")) return { label: "Invoices" };
  if (pathname.startsWith("/subscribe")) return { label: "Subscribe" };
  const first = pathname.split("/").filter(Boolean)[0] ?? "Home";
  return { label: first.charAt(0).toUpperCase() + first.slice(1) };
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    refresh,
    notify,
    askOpen,
    setAskOpen,
    outboxOpen,
    setOutboxOpen,
    notifOpen,
    setNotifOpen,
    cmdOpen,
    setCmdOpen,
    quickCreateModal,
    setQuickCreateModal,
    theme,
    setTheme,
    elapsedSeconds,
    startTimer,
    stopTimer,
  } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const newMenuRef = useRef<HTMLDivElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPromoDismissed(Boolean(state?.workspace.hideSidebarPromo));
  }, [state?.workspace.hideSidebarPromo]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (newMenuRef.current && !newMenuRef.current.contains(e.target as Node)) {
        setNewMenuOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, []);

  const dismissPromo = async () => {
    setPromoDismissed(true);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { hideSidebarPromo: true } }),
    }).catch(() => {});
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const cycleTheme = () => {
    const order: ThemePreference[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    notify(`Theme set to ${next}`);
  };

  const crumb = getBreadcrumb(pathname);
  const trialDaysLeft = (() => {
    if (!state?.workspace.trialEndsAt) return 13;
    const diff = new Date(state.workspace.trialEndsAt).getTime() - Date.now();
    return Math.max(0, Math.min(14, Math.ceil(diff / 86_400_000)));
  })();

  const userInitials = initials(state?.user.name || "User");

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--app-shell-bg)] text-[var(--app-ink)]">
      {/* ─── Left Fixed Sidebar (210px matching live Loopsii) ─── */}
      <aside
        className={cn(
          "no-print flex h-full shrink-0 flex-col bg-[var(--app-shell-bg)] transition-all duration-200 z-30",
          collapsed ? "w-[64px]" : "w-[210px]"
        )}
      >
        {/* Top Wordmark + Collapse */}
        <div className="flex h-[56px] items-center justify-between px-4">
          {!collapsed ? (
            <BrandMark href="/dashboard" wordmark size="sm" />
          ) : (
            <Link
              href="/dashboard"
              aria-label="Loopsii — home"
              className="mx-auto text-[var(--app-label-primary)]"
            >
              <LoopGlyph className="h-4 w-7" />
            </Link>
          )}
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="rounded-lg p-1 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)] transition"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto mb-2 rounded-lg p-1.5 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        {/* Search Trigger (⌘K) */}
        {!collapsed ? (
          <div className="px-3 pb-3">
            <button
              onClick={() => setCmdOpen(true)}
              className="flex w-full items-center justify-between rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-[13px] text-[var(--app-ink-subtle)] hover:border-[var(--app-border-strong)] transition"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" /> Search
              </span>
              <span className="text-[11px] font-medium text-[var(--app-ink-subtle)]">
                ⌘K
              </span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => setCmdOpen(true)}
            title="Search (⌘K)"
            className="mx-auto mb-3 rounded-xl border border-[var(--app-border)] p-2 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
          >
            <Search className="h-4 w-4" />
          </button>
        )}

        {/* 7 Flat Primary Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2.5 space-y-0.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)) ||
              (item.href === "/activity" && pathname.startsWith("/time")) ||
              (item.href === "/recordings" && pathname.startsWith("/meetings")) ||
              (item.href === "/documents" && pathname.startsWith("/invoices"));
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition",
                  active
                    ? "bg-[var(--app-sidebar-active)] text-[var(--app-label-primary)]"
                    : "text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)]/60 hover:text-[var(--app-label-primary)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Cards & Footer */}
        {!collapsed && (
          <div className="px-2.5 pb-3 pt-2 space-y-2.5">
            {/* Promo Card */}
            {!promoDismissed && (
              <div className="loopsii-sidebar-promo relative rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-2.5 space-y-2 overflow-hidden">
                <button
                  onClick={dismissPromo}
                  aria-label="Dismiss"
                  className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80"
                >
                  <X className="h-3 w-3" />
                </button>
                <Link href="/recordings" className="block space-y-2">
                  <div className="h-16 rounded-xl bg-gradient-to-br from-[#2a2a2a] via-[#1b1f23] to-[#2e3a16] border border-[var(--app-border)] flex items-center justify-center gap-2 px-2">
                    <div className="flex flex-col items-center justify-center rounded-lg bg-black/60 px-2 py-1.5 text-[9px] font-mono-code text-white border border-white/10">
                      <span className="h-2 w-2 rounded-full bg-[#dff760] mb-0.5" />
                      04:12
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="h-2 w-4/5 rounded bg-white/25" />
                      <div className="h-1.5 w-3/5 rounded bg-white/15" />
                      <div className="h-1.5 w-2/3 rounded bg-[#dff760]/40" />
                    </div>
                  </div>
                  <div className="px-0.5">
                    <div className="text-[12px] font-semibold leading-tight text-[var(--app-label-primary)]">
                      Record, dictate, and share
                    </div>
                    <p className="mt-1 text-[10.5px] leading-snug text-[var(--app-ink-subtle)]">
                      Capture meetings, record your screen, and dictate anywhere.
                    </p>
                  </div>
                </Link>
              </div>
            )}

            {/* Trial Card */}
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--app-label-primary)]">
                <Gift className="h-3.5 w-3.5 text-[var(--app-ink-muted)]" />
                <span>
                  {state?.workspace.plan === "trial"
                    ? `Trial ends in ${trialDaysLeft} days`
                    : `${state?.workspace.plan} plan active`}
                </span>
              </div>
              <p className="text-[10.5px] text-[var(--app-ink-subtle)] leading-snug">
                {state?.workspace.plan === "trial"
                  ? "Subscribe to keep full access."
                  : "Manage your subscription anytime."}
              </p>
              <Link
                href="/subscribe"
                className="block w-full rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] py-1.5 text-center text-[12px] font-semibold text-[var(--app-label-primary)] hover:bg-[var(--app-surface-hover)] transition"
              >
                {state?.workspace.plan === "trial" ? "Subscribe" : "Manage plan"}
              </Link>
            </div>

            {/* Footer: Account Menu + Notifications Bell */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div ref={accountMenuRef} className="relative flex-1 min-w-0">
                <button
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className="flex w-full items-center gap-2 rounded-xl px-1.5 py-1.5 hover:bg-[var(--app-surface-hover)]/60 transition"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--app-surface-raised)] border border-[var(--app-border)] text-[10.5px] font-semibold text-[var(--app-label-primary)]">
                    {userInitials}
                  </span>
                  <span className="truncate text-[13px] font-medium text-[var(--app-label-primary)]">
                    {state?.user.name ?? "User"}
                  </span>
                </button>

                {accountMenuOpen && (
                  <div className="absolute bottom-11 left-0 z-50 w-56 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1.5 shadow-2xl">
                    <div className="flex items-center gap-2.5 px-2.5 py-2 border-b border-[var(--app-border)] mb-1">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--app-surface-raised)] border border-[var(--app-border)] text-[10.5px] font-semibold">
                        {userInitials}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[var(--app-label-primary)]">
                          {state?.user.name}
                        </div>
                        <div className="truncate text-[10.5px] text-[var(--app-ink-subtle)]">
                          {state?.user.email}
                        </div>
                      </div>
                    </div>
                    <Link
                      href="/settings/account"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                    >
                      <Settings className="h-3.5 w-3.5" /> Settings
                    </Link>
                    <button
                      onClick={cycleTheme}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <SunMoon className="h-3.5 w-3.5" /> Theme
                      </span>
                      <span className="capitalize text-[11px] text-[var(--app-ink-subtle)]">
                        {theme}
                      </span>
                    </button>
                    <Link
                      href="/settings/apps"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Monitor className="h-3.5 w-3.5" /> Windows app
                      </span>
                      <span className="rounded-full bg-[var(--app-surface-raised)] border border-[var(--app-border)] px-1.5 py-0.5 text-[9.5px] text-[var(--app-ink-subtle)]">
                        Beta
                      </span>
                    </Link>
                    <button
                      onClick={() => {
                        setAccountMenuOpen(false);
                        notify("Bug report dialog opened (prototype mode)");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                    >
                      <Bug className="h-3.5 w-3.5" /> Report a bug
                    </button>
                    <div className="my-1 border-t border-[var(--app-border)]" />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Log out
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => setNotifOpen(true)}
                aria-label="Notifications"
                title="Notifications"
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] text-[var(--app-ink-muted)] hover:text-[var(--app-label-primary)] hover:border-[var(--app-border-strong)] transition"
              >
                <Bell className="h-4 w-4" />
                {(state?.outboxEmails.length ?? 0) > 0 && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#dff760]" />
                )}
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* ─── Rounded Main Inner Frame (#323232 dark / #fff light) ─── */}
      <div className="flex flex-1 min-w-0 p-2 pl-0">
        <div className="flex flex-1 min-w-0 flex-col rounded-2xl border border-[var(--app-border)]/80 bg-[var(--app-surface)] overflow-hidden">
          {/* Top Header Bar */}
          <header className="no-print flex h-[58px] shrink-0 items-center justify-between px-6 border-b border-[var(--app-border)]/40">
            <div className="flex items-center gap-1.5 text-[13.5px] font-medium min-w-0">
              <span className="text-[var(--app-ink-muted)]">{crumb.label}</span>
              {crumb.sub && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--app-ink-subtle)]" />
                  <span className="text-[var(--app-label-primary)] truncate">
                    {crumb.sub}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Signature Split Lime Start Timer CTA */}
              {state?.activeTimer ? (
                <button
                  onClick={stopTimer}
                  title="Stop & save timer"
                  className="loopsii-split-cta cursor-pointer"
                >
                  <span className="loopsii-split-circle">
                    <Square className="h-3 w-3 fill-current" />
                  </span>
                  <span className="loopsii-split-pill font-mono-code">
                    {formatDuration(elapsedSeconds)}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() =>
                    startTimer({
                      projectId: state?.projects[0]?.id ?? "",
                      description: "Focus session",
                    })
                  }
                  title="Start timer"
                  className="loopsii-split-cta cursor-pointer"
                >
                  <span className="loopsii-split-circle">
                    <Play className="h-3 w-3 fill-current ml-0.5" />
                  </span>
                  <span className="loopsii-split-pill">Start Timer</span>
                </button>
              )}

              {/* + New Dropdown */}
              <div ref={newMenuRef} className="relative">
                <button
                  onClick={() => setNewMenuOpen((v) => !v)}
                  className="inline-flex h-[34px] items-center gap-1.5 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-raised)] px-4 text-[13px] font-medium text-[var(--app-label-primary)] hover:bg-[var(--app-surface-hover)] transition"
                >
                  <Plus className="h-3.5 w-3.5" /> New
                </button>
                {newMenuOpen && (
                  <div className="absolute right-0 top-11 z-50 w-48 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-1.5 shadow-2xl">
                    {[
                      {
                        label: "New Document",
                        icon: FileText,
                        action: () => setQuickCreateModal("document"),
                      },
                      {
                        label: "New Client",
                        icon: Users,
                        action: () => setQuickCreateModal("client"),
                      },
                      {
                        label: "New Project",
                        icon: Blocks,
                        action: () => setQuickCreateModal("project"),
                      },
                      {
                        label: "New Task",
                        icon: CheckSquare,
                        action: () => setQuickCreateModal("task"),
                      },
                      {
                        label: "Import",
                        icon: Upload,
                        action: () => router.push("/settings/import"),
                      },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => {
                          setNewMenuOpen(false);
                          opt.action();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                      >
                        <opt.icon className="h-3.5 w-3.5" />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Scrollable Route Content */}
          <main className="flex-1 overflow-y-auto px-6 py-6 pb-20">
            <div className="mx-auto max-w-[1260px] w-full">{children}</div>
          </main>
        </div>
      </div>

      {/* ─── Floating Bottom-Right Ask Loopsii (⌘J) Launcher ─── */}
      {!askOpen && (
        <button
          onClick={() => setAskOpen(true)}
          title="Ask Loopsii (⌘J)"
          aria-label="Ask Loopsii"
          className="no-print group fixed bottom-5 right-5 z-40 flex h-[44px] items-center gap-2 rounded-full border border-[var(--app-border-strong)] bg-[var(--app-surface-secondary)] px-3 text-[var(--app-label-primary)] shadow-xl hover:border-[#dff760]/70 hover:bg-[var(--app-surface-raised)] transition-all"
        >
          <LoopGlyph className="h-4 w-6" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold transition-all duration-200 group-hover:max-w-[100px] group-hover:pr-1">
            Ask Loopsii
          </span>
        </button>
      )}

      {/* Overlays */}
      {askOpen && <AskLoopsiiDrawer onClose={() => setAskOpen(false)} />}
      {notifOpen && (
        <NotificationsDialog
          onClose={() => setNotifOpen(false)}
          onOpenOutbox={() => {
            setNotifOpen(false);
            setOutboxOpen(true);
          }}
        />
      )}
      {outboxOpen && <OutboxDrawer onClose={() => setOutboxOpen(false)} />}
      {cmdOpen && (
        <CommandPalette
          onClose={() => setCmdOpen(false)}
          onOpenNotifs={() => {
            setCmdOpen(false);
            setNotifOpen(true);
          }}
          onQuickCreate={(k) => {
            setCmdOpen(false);
            setQuickCreateModal(k);
          }}
        />
      )}
      {quickCreateModal && (
        <QuickCreateDialog
          kind={quickCreateModal}
          onClose={() => setQuickCreateModal(null)}
          onDone={async (msg) => {
            setQuickCreateModal(null);
            await refresh();
            notify(msg, "success");
          }}
        />
      )}
    </div>
  );
}

/* ─── Resizable Ask Loopsii (⌘J) Right Drawer ─── */
function AskLoopsiiDrawer({ onClose }: { onClose: () => void }) {
  const { notify } = useWorkspace();
  const [width, setWidth] = useState(390);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; text: string; mode?: string }>
  >([]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;
    const onMove = (ev: MouseEvent) => {
      const next = Math.min(680, Math.max(320, startW + (startX - ev.clientX)));
      setWidth(next);
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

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

  const dictate = () => {
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (typeof SpeechRec !== "function") {
      notify("Web Speech API isn't available in this browser", "error");
      return;
    }
    const rec = new (SpeechRec as new () => {
      lang: string;
      onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
      start: () => void;
    })();
    rec.lang = "en-US";
    notify("Listening...");
    rec.onresult = (ev) => {
      const text = ev.results[0]?.[0]?.transcript ?? "";
      if (text) setInput((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.start();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ask Loopsii"
      style={{ width }}
      className="no-print fixed right-2 top-2 bottom-2 z-50 flex flex-col rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] shadow-2xl overflow-hidden max-w-[calc(100vw-16px)]"
    >
      {/* Resize handle */}
      <div
        onMouseDown={startResize}
        title="Resize width"
        className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-[#dff760]/40 transition"
      />

      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-[var(--app-border)] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--app-label-primary)]">
          <LoopGlyph className="h-3.5 w-6" />
          <span>Ask Loopsii</span>
        </div>
        <div className="flex items-center gap-1 text-[var(--app-ink-subtle)]">
          <button
            onClick={() => setMessages([])}
            title="New chat"
            className="rounded-lg p-1.5 hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            title="Change chat view"
            onClick={() => setWidth((w) => (w > 480 ? 390 : 540))}
            className="rounded-lg p-1.5 hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
          >
            <PanelLeftOpen className="h-3.5 w-3.5" />
          </button>
          <button
            title="More"
            className="rounded-lg p-1.5 hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onClose}
            title="Hide chat"
            className="rounded-lg p-1.5 hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Chat Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center space-y-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--app-surface-secondary)] border border-[var(--app-border)]">
              <LoopGlyph className="h-5 w-8 text-[var(--app-label-primary)]" />
            </div>
            <h2 className="text-lg font-semibold text-[var(--app-label-primary)]">
              How can Loopsii help?
            </h2>
            <div className="w-full space-y-2">
              {[
                "Summarize my recent meetings",
                "Create a new project",
                "Prepare me for my next meeting",
              ].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => ask(prompt)}
                  className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--app-ink-muted)] hover:border-[var(--app-border-strong)] hover:text-[var(--app-label-primary)] transition"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line",
                m.role === "user"
                  ? "ml-8 bg-[#dff760] text-[#1b1715] font-medium"
                  : "mr-6 border border-[var(--app-border)] bg-[var(--app-surface-secondary)] text-[var(--app-ink)]"
              )}
            >
              {m.text}
              {m.mode && (
                <div className="mt-1.5 text-[10px] font-mono-code text-[var(--app-ink-subtle)]">
                  mode: {m.mode}
                </div>
              )}
            </div>
          ))
        )}
        {busy && (
          <div className="mr-6 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3.5 py-2.5 text-xs text-[var(--app-ink-subtle)]">
            Thinking across your workspace...
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="border-t border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 space-y-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Loopsii anything"
          className="w-full bg-transparent px-1 py-1.5 text-sm text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none"
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Add context"
              onClick={() => notify("Context picker coming soon")}
              className="rounded-lg p-1.5 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
            >
              <Paperclip className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Attach images"
              onClick={() => notify("Image attachments require R2/Blob storage")}
              className="rounded-lg p-1.5 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Dictate"
              onClick={dictate}
              className="rounded-lg p-1.5 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
            >
              <Mic className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="submit"
            disabled={!input.trim() || busy}
            title="Send"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dff760] text-[#1b1715] disabled:opacity-40 hover:bg-[#c6e22f] transition"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─── Notifications Dialog (with optional local Outbox link) ─── */
function NotificationsDialog({
  onClose,
  onOpenOutbox,
}: {
  onClose: () => void;
  onOpenOutbox: () => void;
}) {
  const { state } = useWorkspace();
  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--app-border)] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[var(--app-label-primary)]">
            Notifications
          </h2>
          <div className="flex items-center gap-2">
            <button
              disabled
              className="text-[11px] font-medium text-[var(--app-ink-subtle)] disabled:opacity-50"
            >
              Mark all as read
            </button>
            <Link
              href="/settings/notifications"
              onClick={onClose}
              title="Notification options"
              className="rounded-lg p-1 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
            >
              <Settings className="h-3.5 w-3.5" />
            </Link>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="max-h-80 overflow-y-auto p-4 space-y-2">
          {(state?.activityEvents.length ?? 0) === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--app-ink-subtle)]">
              No notifications yet.
            </p>
          ) : (
            state?.activityEvents.slice(0, 6).map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 text-xs"
              >
                <span className="font-semibold text-[var(--app-label-primary)]">
                  {ev.actorName}
                </span>{" "}
                <span className="text-[var(--app-ink-muted)]">{ev.verb}</span>{" "}
                <span className="font-medium text-[var(--app-label-primary)]">
                  {ev.targetTitle}
                </span>
              </div>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-[var(--app-border)] px-5 py-3 text-xs">
          <span className="text-[var(--app-ink-subtle)]">
            Dev outbox: {state?.outboxEmails.length ?? 0} mocked email(s)
          </span>
          <button
            onClick={onOpenOutbox}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1 font-medium hover:bg-[var(--app-surface-hover)]"
          >
            <Inbox className="h-3 w-3" /> View Outbox
          </button>
        </div>
      </div>
    </div>
  );
}

function OutboxDrawer({ onClose }: { onClose: () => void }) {
  const { state, notify } = useWorkspace();
  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[var(--app-surface)] border-l border-[var(--app-border)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--app-border)] px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-[var(--app-label-primary)]">
              In-App Outbox (Dev Helper)
            </div>
            <div className="text-[11px] text-[var(--app-ink-subtle)]">
              Simulated emails, magic links &amp; share invites
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-[var(--app-surface-hover)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {state?.outboxEmails.map((mail) => (
            <div
              key={mail.id}
              className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3.5 space-y-2"
            >
              <div className="text-[11px] font-mono-code text-[var(--app-ink-subtle)]">
                To: {mail.toEmail}
              </div>
              <div className="text-sm font-semibold text-[var(--app-label-primary)]">
                {mail.subject}
              </div>
              <p className="text-xs text-[var(--app-ink-muted)] leading-relaxed">
                {mail.body}
              </p>
              {mail.actionUrl && (
                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={mail.actionUrl}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-full bg-[#dff760] px-3 py-1 text-xs font-semibold text-[#1b1715]"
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
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1 text-xs font-medium hover:bg-[var(--app-surface-hover)]"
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

/* ─── Search (⌘K) Dialog matching live Loopsii verbatim ─── */
function CommandPalette({
  onClose,
  onOpenNotifs,
  onQuickCreate,
}: {
  onClose: () => void;
  onOpenNotifs: () => void;
  onQuickCreate: (k: "client" | "project" | "task" | "document") => void;
}) {
  const { state, startTimer } = useWorkspace();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const actions = [
    {
      label: "Start timer",
      hint: "↵",
      icon: Play,
      run: () => {
        startTimer({
          projectId: state?.projects[0]?.id ?? "",
          description: "Focus session",
        });
        onClose();
      },
    },
    { label: "New task", icon: CheckSquare, run: () => onQuickCreate("task") },
    { label: "New project", icon: Blocks, run: () => onQuickCreate("project") },
    { label: "New client", icon: Users, run: () => onQuickCreate("client") },
    {
      label: "New invoice",
      icon: Receipt,
      run: () => {
        router.push("/invoices/new");
        onClose();
      },
    },
    { label: "Notifications", icon: Bell, run: onOpenNotifs },
  ].filter((a) => !q || a.label.toLowerCase().includes(q));

  const goTo = [
    { label: "Home", href: "/dashboard" },
    { label: "Activity", href: "/activity" },
    { label: "Reports", href: "/reports" },
    { label: "Projects", href: "/projects" },
    { label: "Clients", href: "/clients" },
    { label: "Recordings", href: "/recordings" },
    { label: "Tasks", href: "/tasks" },
    { label: "Invoices", href: "/documents?type=invoice" },
    { label: "Documents", href: "/documents" },
    { label: "Income", href: "/income" },
  ].filter((g) => !q || g.label.toLowerCase().includes(q));

  const results = q
    ? [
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
        ...(state?.documents ?? []).map((d) => ({
          label: d.title,
          kind: "Doc",
          href: "/documents",
        })),
        ...(state?.recordings ?? []).map((r) => ({
          label: r.title,
          kind: "Recording",
          href: `/recordings/${r.id}`,
        })),
      ].filter((r) => `${r.label} ${r.kind}`.toLowerCase().includes(q))
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/55 pt-20 px-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--app-border)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--app-ink-subtle)] shrink-0" />
          <input
            autoFocus
            aria-label="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recordings, projects, clients, docs… or type an action"
            className="flex-1 bg-transparent text-sm text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-md border border-[var(--app-border)] px-1.5 py-0.5 text-[10px] text-[var(--app-ink-subtle)]"
          >
            Esc
          </button>
        </div>
        <div className="max-h-[420px] overflow-y-auto p-2 space-y-3">
          {actions.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--app-ink-subtle)]">
                Actions
              </div>
              {actions.map((a) => (
                <button
                  key={a.label}
                  onClick={a.run}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <a.icon className="h-3.5 w-3.5" /> {a.label}
                  </span>
                  {a.hint && (
                    <span className="text-[11px] text-[var(--app-ink-subtle)]">
                      {a.hint}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {goTo.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--app-ink-subtle)]">
                Go to
              </div>
              <div className="grid grid-cols-2 gap-0.5">
                {goTo.map((g) => (
                  <button
                    key={g.label}
                    onClick={() => {
                      router.push(g.href);
                      onClose();
                    }}
                    className="rounded-xl px-3 py-2 text-left text-[13px] text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--app-ink-subtle)]">
                Results
              </div>
              {results.slice(0, 12).map((r, i) => (
                <button
                  key={`${r.href}-${i}`}
                  onClick={() => {
                    router.push(r.href);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] hover:bg-[var(--app-surface-hover)]"
                >
                  <span className="truncate font-medium text-[var(--app-label-primary)]">
                    {r.label}
                  </span>
                  <span className="rounded-md bg-[var(--app-surface-secondary)] px-2 py-0.5 text-[10px] text-[var(--app-ink-subtle)] border border-[var(--app-border)]">
                    {r.kind}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Global Quick-Create Modal matching live Loopsii fields ─── */
const PROJECT_COLORS = [
  { name: "Butter", value: "#f3e29a" },
  { name: "Lime", value: "#dff760" },
  { name: "Sky", value: "#bce6fa" },
  { name: "Apricot", value: "#f3bd77" },
  { name: "Sage", value: "#aac2aa" },
];

export function QuickCreateDialog({
  kind,
  onClose,
  onDone,
}: {
  kind: "client" | "project" | "task" | "document";
  onClose: () => void;
  onDone: (message: string) => Promise<void>;
}) {
  const { state } = useWorkspace();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [clientId, setClientId] = useState(state?.clients[0]?.id ?? "");
  const [projectId, setProjectId] = useState(state?.projects[0]?.id ?? "");
  const [budget, setBudget] = useState("5000");
  const [hourlyRate, setHourlyRate] = useState("120");
  const [color, setColor] = useState(PROJECT_COLORS[0].value);
  const [stage, setStage] = useState("planning");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [scope, setScope] = useState("");
  const [isExtraBudget, setIsExtraBudget] = useState(false);
  const [extraPrice, setExtraPrice] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (kind === "client") {
        await fetch("/api/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, company: name, email, status: "active" }),
        });
        await onDone("Client created");
      } else if (kind === "project") {
        await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            clientId: clientId || null,
            color,
            budgetCents: Math.round(Number(budget || 0) * 100),
            hourlyRateCents: Math.round(Number(hourlyRate || 0) * 100),
            status: stage === "working" ? "active" : stage === "closure" ? "completed" : "planning",
            startDate,
            dueDate,
          }),
        });
        await onDone("Project created");
      } else if (kind === "task") {
        await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: name,
            projectId: projectId || state?.projects[0]?.id,
            status,
            priority,
            description,
            startDate,
            dueDate,
            scope: scope.trim(),
            extraPriceCents: isExtraBudget && extraPrice ? Math.round(Number(extraPrice) * 100) : undefined,
            isChangeRequest: isExtraBudget,
          }),
        });
        await onDone("Task created");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (kind === "document") {
    const options = [
      { label: "Invoice", desc: "Bill a client", run: () => { onClose(); router.push("/invoices/new"); } },
      { label: "Agreement", desc: "Contract with signature", type: "agreement" },
      { label: "Proposal", desc: "Pitch scope & estimate", type: "proposal" },
      { label: "Estimate", desc: "Line-item quote", type: "proposal" },
      { label: "Empty document", desc: "Start from blank", type: "note" },
      { label: "Upload a PDF", desc: "Attach existing doc", run: () => { onClose(); router.push("/documents"); } },
    ];
    return (
      <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
        <div className="w-full max-w-md rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--app-label-primary)]">New document</h2>
            <button onClick={onClose} className="rounded-lg p-1 hover:bg-[var(--app-surface-hover)]"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {options.map((opt) => (
              <button
                key={opt.label}
                onClick={async () => {
                  if (opt.run) return opt.run();
                  await fetch("/api/documents", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      title: `New ${opt.label}`,
                      type: opt.type,
                      projectId: state?.projects[0]?.id ?? null,
                      clientId: state?.clients[0]?.id ?? null,
                    }),
                  });
                  await onDone(`${opt.label} created`);
                  router.push("/documents");
                }}
                className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 text-left hover:border-[#dff760]/70 transition"
              >
                <div className="text-xs font-semibold text-[var(--app-label-primary)]">{opt.label}</div>
                <div className="text-[11px] text-[var(--app-ink-subtle)] mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--app-label-primary)]">
            {kind === "client" ? "New client" : kind === "project" ? "New project" : "New task"}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-[var(--app-surface-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        {kind === "client" && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-[var(--app-ink-muted)]">Client name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter client name" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-sm outline-none focus:border-[#dff760]" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--app-ink-muted)]">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@example.com" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-sm outline-none focus:border-[#dff760]" />
            </div>
          </div>
        )}

        {kind === "project" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[var(--app-ink-muted)]">Project color</span>
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={() => setColor(c.value)}
                  className={cn("h-5 w-5 rounded-full border-2", color === c.value ? "border-white scale-110" : "border-transparent")}
                  style={{ background: c.value }}
                />
              ))}
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--app-ink-muted)]">Project name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-sm outline-none focus:border-[#dff760]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Client</label>
                <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs">
                  <option value="">No client</option>
                  {state?.clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Stage</label>
                <select value={stage} onChange={(e) => setStage(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs">
                  <option value="negotiation">Negotiation</option>
                  <option value="planning">Planning</option>
                  <option value="working">Working</option>
                  <option value="closure">Closure</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Estimated budget (USD)</label>
                <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs font-mono-code" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Hourly rate (USD)</label>
                <input type="number" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs font-mono-code" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Start date</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Due date</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs" />
              </div>
            </div>
          </div>
        )}

        {kind === "task" && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-[var(--app-ink-muted)]">Title</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Task title" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-sm outline-none focus:border-[#dff760]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Project</label>
                <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs">
                  {state?.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Scope tag (optional)</label>
                <input value={scope} onChange={(e) => setScope(e.target.value)} placeholder="e.g. Design, Backend" className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs outline-none focus:border-[#dff760]" />
              </div>
            </div>
            <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--app-ink-muted)]">Budget / Change request</span>
                <div className="inline-flex rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] p-0.5 text-[11px]">
                  <button type="button" onClick={() => setIsExtraBudget(false)} className={cn("rounded-full px-2.5 py-0.5 font-medium", !isExtraBudget ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]" : "text-[var(--app-ink-subtle)]")}>In scope</button>
                  <button type="button" onClick={() => setIsExtraBudget(true)} className={cn("rounded-full px-2.5 py-0.5 font-medium", isExtraBudget ? "bg-[#f03a23]/25 text-[#ff7966]" : "text-[var(--app-ink-subtle)]")}>Extra (CR)</button>
                </div>
              </div>
              {isExtraBudget && (
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={extraPrice}
                  onChange={(e) => setExtraPrice(e.target.value)}
                  placeholder="Fixed extra price (leave blank for hourly)"
                  className="w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] px-2.5 py-1.5 text-xs font-mono-code outline-none focus:border-[#dff760]"
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs">
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">In Review</option>
                  <option value="done">Done</option>
                  <option value="backlog">Backlog</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--app-ink-muted)]">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-2.5 text-xs outline-none focus:border-[#dff760]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Start date</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--app-ink-muted)]">Due date</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2 text-xs" />
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--app-border-strong)] px-4 py-2 text-xs font-medium text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715] hover:bg-[#c6e22f] disabled:opacity-50"
          >
            {submitting ? "Saving..." : kind === "task" ? "Create task" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
