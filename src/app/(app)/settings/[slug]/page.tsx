"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Check,
  Code2,
  Copy,
  CreditCard,
  Download,
  Globe,
  Key,
  Link2,
  Palette,
  RefreshCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  User,
  X,
  BookOpen,
} from "lucide-react";
import { useWorkspace, type ThemePreference } from "@/components/WorkspaceProvider";
import { cn } from "@/lib/utils";

const MAIN_SECTIONS = [
  { slug: "account", label: "Account", icon: User },
  { slug: "personalization", label: "Personalization", icon: Palette },
  { slug: "calendars", label: "Connections", icon: Link2 },
  { slug: "workspace", label: "Workspace", icon: Globe },
  { slug: "business", label: "Business details", icon: Building2 },
  { slug: "billing", label: "Billing", icon: CreditCard },
  { slug: "import", label: "Import", icon: Upload },
  { slug: "glossary", label: "Glossary", icon: BookOpen },
  { slug: "notifications", label: "Notifications", icon: Bell },
  { slug: "api", label: "API", icon: Code2 },
] as const;

const APPS_SECTION = { slug: "apps", label: "Apps & extensions", icon: Download };

const DEFAULT_STAGES = [
  { id: "negotiation", label: "Negotiation", color: "#f3bd77" },
  { id: "planning", label: "Planning", color: "#9ec3d5" },
  { id: "working", label: "Working", color: "#dff760" },
  { id: "closure", label: "Closure", color: "#aac2aa" },
];

const THIRD_PARTY_IMPORTERS = [
  "Loom",
  "Toggl",
  "Harvest",
  "Clockify",
  "Notion",
  "Trello",
  "Asana",
  "ClickUp",
  "Granola",
];

export default function SettingsSlugPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { state, refresh, notify, theme, setTheme } = useWorkspace();
  const [navSearch, setNavSearch] = useState("");

  // Form states
  const [userName, setUserName] = useState(state?.user.name ?? "");
  const [userEmail, setUserEmail] = useState(state?.user.email ?? "");
  const [shareUsageData, setShareUsageData] = useState(Boolean(state?.workspace.shareUsageData));
  const [currency, setCurrency] = useState(state?.workspace.defaultCurrency ?? "USD");
  const [timezone, setTimezone] = useState(state?.workspace.timezone ?? "(GMT+5:30) Calcutta");
  const [dateFormat, setDateFormat] = useState(state?.workspace.dateFormat ?? "MM/DD/YYYY");
  const [startMonday, setStartMonday] = useState(state?.workspace.startWeekOnMonday ?? true);
  const [hourlyRate, setHourlyRate] = useState(
    String((state?.workspace.defaultHourlyRateCents ?? 0) / 100)
  );
  const [stages, setStages] = useState(
    state?.workspace.customProjectStages ?? DEFAULT_STAGES
  );
  const [genBriefs, setGenBriefs] = useState(state?.workspace.generateMeetingBriefs ?? true);
  const [emailBriefs, setEmailBriefs] = useState(state?.workspace.emailMeetingBriefs ?? false);
  const [wsSlug, setWsSlug] = useState(state?.workspace.slug ?? "workspace");
  const [accentColor, setAccentColor] = useState(state?.workspace.accentColor ?? "#E0F661");
  const [bizName, setBizName] = useState(state?.workspace.businessName ?? "");
  const [bizEmail, setBizEmail] = useState(state?.workspace.businessEmail ?? "");
  const [taxId, setTaxId] = useState(state?.workspace.taxId ?? "");
  const [regNo, setRegNo] = useState(state?.workspace.registrationNo ?? "");
  const [country, setCountry] = useState(state?.workspace.country ?? "");
  const [street, setStreet] = useState(state?.workspace.street ?? "");
  const [city, setCity] = useState(state?.workspace.city ?? "");
  const [stateRegion, setStateRegion] = useState(state?.workspace.stateRegion ?? "");
  const [zip, setZip] = useState(state?.workspace.zip ?? "");
  const [defaultTaxRate, setDefaultTaxRate] = useState(String(state?.workspace.defaultTaxRate ?? 0));
  const [bankName, setBankName] = useState(state?.workspace.bankName ?? "");
  const [accountHolder, setAccountHolder] = useState(state?.workspace.accountHolder ?? "");
  const [iban, setIban] = useState(state?.workspace.iban ?? "");
  const [bicSwift, setBicSwift] = useState(state?.workspace.bicSwift ?? "");
  const [accountNumber, setAccountNumber] = useState(state?.workspace.accountNumber ?? "");
  const [routingCode, setRoutingCode] = useState(state?.workspace.routingCode ?? "");
  const [sepaQr, setSepaQr] = useState(Boolean(state?.workspace.sepaQrEnabled));
  const [sigTab, setSigTab] = useState<"Draw" | "Type" | "Upload">("Type");
  const [sigText, setSigText] = useState(state?.user.name ?? "");
  const [importTab, setImportTab] = useState<"available" | "completed">("available");
  const [csvText, setCsvText] = useState("title,priority\nAudit homepage contrast,high\nSend sprint recap,medium");
  const [term, setTerm] = useState("");
  const [pronunciation, setPronunciation] = useState("");
  const [keyName, setKeyName] = useState("");
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);
  const [inAppComments, setInAppComments] = useState(state?.workspace.notifications.inAppComments ?? true);
  const [inAppTasksDue, setInAppTasksDue] = useState(state?.workspace.notifications.inAppTasksDue ?? true);
  const [emailComments, setEmailComments] = useState(state?.workspace.notifications.emailComments ?? true);
  const [emailTips, setEmailTips] = useState(state?.workspace.notifications.emailTips ?? false);

  if (!state) return null;

  const q = navSearch.trim().toLowerCase();
  const visibleSections = MAIN_SECTIONS.filter(
    (s) => !q || s.label.toLowerCase().includes(q)
  );

  const patchSettings = async (payload: Record<string, unknown>, msg = "Settings saved") => {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await refresh();
    notify(msg, "success");
  };

  const copyText = (val: string, label: string) => {
    navigator.clipboard?.writeText(val);
    notify(`${label} copied`, "success");
  };

  const importCsv = async () => {
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const rows = lines
      .slice(lines[0]?.toLowerCase().startsWith("title") ? 1 : 0)
      .map((l) => {
        const [title, priority] = l.split(",").map((x) => x.trim());
        return { title, priority };
      });
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        importCsvTasks: rows,
        importProjectId: state.projects[0]?.id,
      }),
    });
    const data = await res.json().catch(() => ({}));
    await refresh();
    notify(
      `Imported ${data?.importResult?.added ?? rows.length} task(s), skipped ${data?.importResult?.skipped ?? 0} duplicate(s)`,
      "success"
    );
  };

  const exportBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      clients: state.clients,
      tasks: state.tasks,
      meetings: state.meetings,
      timeEntries: state.timeEntries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "loopsii-workspace-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Downloaded workspace JSON backup", "success");
  };

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2 text-xs text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none focus:border-[#dff760]";
  const cardCls =
    "rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-4";

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-6 backdrop-blur-[2px]"
      onClick={() => router.push("/dashboard")}
    >
      <div
        role="dialog"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[min(86vh,760px)] w-full max-w-[1000px] overflow-hidden rounded-2xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] shadow-2xl"
      >
        {/* Left Settings Sidebar */}
        <aside className="flex w-[224px] shrink-0 flex-col border-r border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-3">
          <div className="relative mb-3">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--app-ink-subtle)]" />
            <input
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search"
              className="w-full rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] pl-8 pr-2.5 py-1.5 text-xs outline-none focus:border-[#dff760]"
            />
          </div>

          <nav aria-label="Settings sections" className="flex-1 overflow-y-auto space-y-0.5">
            {visibleSections.map((sec) => {
              const Icon = sec.icon;
              const active = slug === sec.slug;
              return (
                <Link
                  key={sec.slug}
                  href={`/settings/${sec.slug}`}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium transition",
                    active
                      ? "bg-[var(--app-sidebar-active)] text-[var(--app-label-primary)]"
                      : "text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)]/60 hover:text-[var(--app-label-primary)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{sec.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Pinned Bottom Item: Apps & extensions */}
          <div className="border-t border-[var(--app-border)] pt-2 mt-2">
            <Link
              href={`/settings/${APPS_SECTION.slug}`}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium transition",
                slug === APPS_SECTION.slug
                  ? "bg-[var(--app-sidebar-active)] text-[var(--app-label-primary)]"
                  : "text-[var(--app-ink-muted)] hover:bg-[var(--app-surface-hover)]/60 hover:text-[var(--app-label-primary)]"
              )}
            >
              <APPS_SECTION.icon className="h-3.5 w-3.5 shrink-0" />
              <span>{APPS_SECTION.label}</span>
            </Link>
          </div>
        </aside>

        {/* Right Content Pane */}
        <div className="flex flex-1 min-w-0 flex-col">
          <div className="flex items-center justify-between border-b border-[var(--app-border)] px-6 py-4">
            <h1 className="text-base font-semibold text-[var(--app-label-primary)]">
              {[...MAIN_SECTIONS, APPS_SECTION].find((s) => s.slug === slug)?.label ?? "Settings"}
            </h1>
            <button
              onClick={() => router.push("/dashboard")}
              aria-label="Close"
              className="rounded-lg p-1.5 text-[var(--app-ink-subtle)] hover:bg-[var(--app-surface-hover)] hover:text-[var(--app-label-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* 1. Account */}
            {slug === "account" && (
              <>
                <div className={cardCls}>
                  <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Details</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] text-[var(--app-ink-subtle)]">Display name</label>
                      <input value={userName} onChange={(e) => setUserName(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="text-[11px] text-[var(--app-ink-subtle)]">Email address</label>
                      <input value={userEmail} onChange={(e) => setUserEmail(e.target.value)} className={inputCls} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => patchSettings({ user: { name: userName, email: userEmail } }, "Account updated")}
                      className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]"
                    >
                      Save changes
                    </button>
                    <button
                      onClick={() => notify("Photo upload requires R2/Blob storage")}
                      className="rounded-full border border-[var(--app-border-strong)] px-3.5 py-1.5 text-xs font-medium"
                    >
                      Change photo
                    </button>
                  </div>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Security</h2>
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <div className="font-medium">Two-factor authentication</div>
                      <div className="text-[var(--app-ink-subtle)]">Add an extra layer of account protection.</div>
                    </div>
                    <button onClick={() => notify("2FA setup requires Better Auth plugin")} className="rounded-full border border-[var(--app-border-strong)] px-3.5 py-1.5 font-medium">Set up</button>
                  </div>
                  <div className="flex items-center justify-between text-xs border-t border-[var(--app-border)] pt-3">
                    <div className="pr-4">
                      <div className="font-medium">Log out everywhere</div>
                      <div className="text-[var(--app-ink-subtle)]">Ends every session of your account — other browsers and the desktop app included. Log out in the sidebar only ends this one.</div>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch("/api/auth/logout", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ everywhere: true }),
                        });
                        router.push("/login");
                      }}
                      className="shrink-0 rounded-full border border-[var(--app-border-strong)] px-3.5 py-1.5 font-medium"
                    >
                      Log out everywhere
                    </button>
                  </div>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Connected accounts</h2>
                  {["Google", "Apple", "GitHub"].map((prov) => (
                    <div key={prov} className="flex items-center justify-between text-xs py-1">
                      <span className="font-medium">{prov}</span>
                      <button onClick={() => notify(`${prov} OAuth not configured in local prototype`)} className="rounded-full border border-[var(--app-border-strong)] px-3.5 py-1 font-medium">
                        Connect
                      </button>
                    </div>
                  ))}
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold text-[var(--app-label-primary)]">Privacy</h2>
                  <label className="flex items-start justify-between gap-4 text-xs cursor-pointer">
                    <div>
                      <div className="font-medium">Share usage data</div>
                      <div className="text-[var(--app-ink-subtle)] mt-0.5 leading-relaxed">
                        Which pages you open, which buttons you press, and a replay of how you move through the app, tied to your account. What you type and your content (names, notes, documents, transcripts) stay hidden; replays are kept for 30 days.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={shareUsageData}
                      onChange={(e) => {
                        setShareUsageData(e.target.checked);
                        patchSettings({ workspace: { shareUsageData: e.target.checked } }, "Privacy updated");
                      }}
                    />
                  </label>
                </div>

                <div className="rounded-2xl border border-[#f03a23]/40 bg-[#f03a23]/10 p-5 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-[#ff7966]">Danger zone</div>
                    <div className="text-xs text-[var(--app-ink-subtle)]">Permanently delete your account and workspace.</div>
                  </div>
                  <button
                    onClick={() => notify("Delete account disabled in demo mode", "error")}
                    className="rounded-full border border-[#f03a23]/60 px-4 py-1.5 text-xs font-semibold text-[#ff7966]"
                  >
                    Delete account
                  </button>
                </div>
              </>
            )}

            {/* 2. Personalization */}
            {slug === "personalization" && (
              <>
                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Appearance</h2>
                  <div className="grid grid-cols-3 gap-2">
                    {(["system", "light", "dark"] as ThemePreference[]).map((pref) => (
                      <button
                        key={pref}
                        onClick={() => {
                          setTheme(pref);
                          notify(`Theme set to ${pref}`, "success");
                        }}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize transition",
                          theme === pref
                            ? "border-[#dff760] bg-[#dff760]/15 text-[var(--app-label-primary)]"
                            : "border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-ink-muted)]"
                        )}
                      >
                        {pref}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Language &amp; region</h2>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-[11px] text-[var(--app-ink-subtle)]">Currency</label>
                      <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputCls}>
                        <option>USD</option><option>EUR</option><option>GBP</option><option>INR</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-[var(--app-ink-subtle)]">Time zone</label>
                      <input value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="text-[11px] text-[var(--app-ink-subtle)]">Date format</label>
                      <select value={dateFormat} onChange={(e) => setDateFormat(e.target.value as typeof dateFormat)} className={inputCls}>
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      </select>
                    </div>
                  </div>
                  <label className="flex items-center justify-between text-xs">
                    <span>Start week on Monday</span>
                    <input type="checkbox" checked={startMonday} onChange={(e) => setStartMonday(e.target.checked)} />
                  </label>
                </div>

                <div id="hourly-rate" className={cardCls}>
                  <h2 className="text-sm font-semibold">Hourly rate</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)]">
                    Default hourly rate ({currency}) — Used for projects without their own rate.
                  </p>
                  <div className="flex items-center gap-2 max-w-xs">
                    <input type="number" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className={inputCls} />
                    <span className="text-xs text-[var(--app-ink-subtle)] whitespace-nowrap mt-1">/ hour</span>
                  </div>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Project stages</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)]">
                    Give the stages your own names and colours. Projects keep their stage; only how it is shown changes.
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {stages.map((st, idx) => (
                      <div key={st.id} className="flex items-center gap-2">
                        <input
                          type="color"
                          value={st.color}
                          onChange={(e) =>
                            setStages((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, color: e.target.value } : x))
                            )
                          }
                          className="h-8 w-8 rounded border border-[var(--app-border)] bg-transparent"
                        />
                        <input
                          value={st.label}
                          onChange={(e) =>
                            setStages((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                            )
                          }
                          className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Meeting briefs</h2>
                  <label className="flex items-center justify-between text-xs">
                    <div>
                      <div className="font-medium">Generate meeting briefs</div>
                      <div className="text-[var(--app-ink-subtle)]">Automatically prepare a brief 15 minutes before each meeting.</div>
                    </div>
                    <input type="checkbox" checked={genBriefs} onChange={(e) => setGenBriefs(e.target.checked)} />
                  </label>
                  <label className="flex items-center justify-between text-xs border-t border-[var(--app-border)] pt-3">
                    <div>
                      <div className="font-medium">Send by email</div>
                      <div className="text-[var(--app-ink-subtle)]">Get your meeting brief by email about 15 minutes before the call.</div>
                    </div>
                    <input type="checkbox" checked={emailBriefs} onChange={(e) => setEmailBriefs(e.target.checked)} />
                  </label>
                </div>

                <button
                  onClick={() =>
                    patchSettings({
                      workspace: {
                        defaultCurrency: currency,
                        timezone,
                        dateFormat,
                        startWeekOnMonday: startMonday,
                        defaultHourlyRateCents: Math.round(Number(hourlyRate || 0) * 100),
                        customProjectStages: stages,
                        generateMeetingBriefs: genBriefs,
                        emailMeetingBriefs: emailBriefs,
                      },
                    }, "Personalization saved")
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715]"
                >
                  <Check className="h-3.5 w-3.5" /> Save personalization
                </button>
              </>
            )}

            {/* 3. Connections */}
            {slug === "calendars" && (
              <>
                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Connected calendars</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)]">
                    Loopsii uses your calendar events to match meetings to projects and create briefs.
                  </p>
                  <div className="rounded-xl border border-dashed border-[var(--app-border-strong)] p-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[var(--app-ink-subtle)]">No calendar connected yet.</span>
                    <button
                      onClick={() => notify("Google Calendar OAuth is mocked in local prototype")}
                      className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]"
                    >
                      Connect Google Calendar
                    </button>
                  </div>
                </div>
                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Gmail</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)] leading-relaxed">
                    Loopsii reads your email threads with clients and meeting guests to inform briefs and Ask Loopsii. Only threads with people you work with are copied. On Google&apos;s screen, tick the box that lets Loopsii view your email.
                  </p>
                  <button
                    onClick={() => notify("Gmail OAuth is mocked in local prototype")}
                    className="rounded-full border border-[var(--app-border-strong)] px-4 py-1.5 text-xs font-medium"
                  >
                    Connect Gmail
                  </button>
                </div>
              </>
            )}

            {/* 4. Workspace */}
            {slug === "workspace" && (
              <>
                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Workspace</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)]">
                    Create a custom link for your client portal. Only lowercase letters, numbers and hyphens.
                  </p>
                  <div className="flex items-center gap-0 max-w-md">
                    <input
                      value={wsSlug}
                      onChange={(e) => setWsSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                      className="flex-1 rounded-l-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2 text-xs font-mono-code"
                    />
                    <span className="rounded-r-xl border border-l-0 border-[var(--app-border)] bg-[var(--app-surface-raised)] px-3 py-2 text-xs text-[var(--app-ink-subtle)]">
                      .loopsii.com/
                    </span>
                  </div>
                  <button
                    onClick={() => patchSettings({ workspace: { slug: wsSlug } }, "Workspace link saved")}
                    className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]"
                  >
                    Save
                  </button>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Portal branding</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)]">
                    Customize your client portal with your logo and brand color.
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <div className="text-[11px] text-[var(--app-ink-subtle)] mb-1">Accent color</div>
                      <div className="flex items-center gap-2">
                        <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-8 w-8 rounded border border-[var(--app-border)] bg-transparent" />
                        <span className="font-mono-code text-xs">{accentColor}</span>
                      </div>
                    </div>
                    <button onClick={() => setAccentColor("#E0F661")} className="rounded-full border border-[var(--app-border-strong)] px-3 py-1.5 text-xs">Reset to default</button>
                    <button onClick={() => patchSettings({ workspace: { accentColor } }, "Portal branding saved")} className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]">Save</button>
                  </div>
                </div>
              </>
            )}

            {/* 5. Business details */}
            {slug === "business" && (
              <>
                <div className={cardCls}>
                  <div>
                    <h2 className="text-sm font-semibold">Business details</h2>
                    <p className="text-xs text-[var(--app-ink-subtle)]">Printed on your invoices.</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Business name</label><input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Your business name" className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Business email</label><input value={bizEmail} onChange={(e) => setBizEmail(e.target.value)} placeholder="billing@yourbusiness.com" className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">VAT / Tax ID</label><input value={taxId} onChange={(e) => setTaxId(e.target.value)} placeholder="Tax number" className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Registration no.</label><input value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="KRS / REGON / company no." className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Country</label><input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="—" className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Street</label><input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Street and number" className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">City</label><input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">State</label><input value={stateRegion} onChange={(e) => setStateRegion(e.target.value)} placeholder="State / region" className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">ZIP</label><input value={zip} onChange={(e) => setZip(e.target.value)} className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Default tax rate (%)</label><input type="number" value={defaultTaxRate} onChange={(e) => setDefaultTaxRate(e.target.value)} placeholder="e.g. 21%" className={inputCls} /></div>
                  </div>
                </div>

                <div className={cardCls}>
                  <div>
                    <h2 className="text-sm font-semibold">Payment details</h2>
                    <p className="text-xs text-[var(--app-ink-subtle)]">Your main bank account, printed on invoices.</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Bank name</label><input value={bankName} onChange={(e) => setBankName(e.target.value)} className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Account holder</label><input value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">IBAN</label><input value={iban} onChange={(e) => setIban(e.target.value)} className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">BIC / SWIFT</label><input value={bicSwift} onChange={(e) => setBicSwift(e.target.value)} className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Account number</label><input value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className={inputCls} /></div>
                    <div><label className="text-[11px] text-[var(--app-ink-subtle)]">Routing / sort code</label><input value={routingCode} onChange={(e) => setRoutingCode(e.target.value)} className={inputCls} /></div>
                  </div>
                  <label className="flex items-center justify-between text-xs pt-2 border-t border-[var(--app-border)]">
                    <div>
                      <div className="font-medium">Scan to pay</div>
                      <div className="text-[var(--app-ink-subtle)]">QR code on EUR invoices — SEPA banking apps scan it into a prefilled transfer.</div>
                    </div>
                    <input type="checkbox" checked={sepaQr} onChange={(e) => setSepaQr(e.target.checked)} />
                  </label>
                </div>

                <div className={cardCls}>
                  <div>
                    <h2 className="text-sm font-semibold">Signature</h2>
                    <p className="text-xs text-[var(--app-ink-subtle)]">Used on your agreements.</p>
                  </div>
                  <div className="flex gap-1.5">
                    {(["Draw", "Type", "Upload"] as const).map((t) => (
                      <button key={t} onClick={() => setSigTab(t)} className={cn("rounded-full px-3 py-1 text-xs font-medium", sigTab === t ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]" : "text-[var(--app-ink-subtle)]")}>{t}</button>
                    ))}
                  </div>
                  <input value={sigText} onChange={(e) => setSigText(e.target.value)} placeholder="Type your signature" className={cn(inputCls, "font-hand text-2xl py-3")} />
                </div>

                <button
                  onClick={() =>
                    patchSettings({
                      workspace: {
                        businessName: bizName,
                        businessEmail: bizEmail,
                        taxId,
                        registrationNo: regNo,
                        country,
                        street,
                        city,
                        stateRegion,
                        zip,
                        defaultTaxRate: Number(defaultTaxRate || 0),
                        bankName,
                        accountHolder,
                        iban,
                        bicSwift,
                        accountNumber,
                        routingCode,
                        sepaQrEnabled: sepaQr,
                      },
                    }, "Business details saved")
                  }
                  className="rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715]"
                >
                  Save
                </button>
              </>
            )}

            {/* 6. Billing */}
            {slug === "billing" && (
              <div className={cardCls}>
                <div>
                  <h2 className="text-base font-semibold">13 days left on your free trial</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)] mt-0.5">
                    You won&apos;t be charged until your trial ends. (Simulated locally.)
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--app-ink-muted)] list-disc pl-5">
                  <li>Unlimited meeting recording and on-device transcription</li>
                  <li>AI notes, summaries and action items</li>
                  <li>Time tracking, projects, invoices and client workspaces</li>
                </ul>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(["yearly", "monthly"] as const).map((plan) => (
                    <button
                      key={plan}
                      onClick={() => patchSettings({ workspace: { plan } }, `Switched to ${plan} plan`)}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition",
                        state.workspace.plan === plan
                          ? "border-[#dff760] bg-[#dff760]/10"
                          : "border-[var(--app-border)] bg-[var(--app-surface)]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold capitalize">{plan}</span>
                        {plan === "yearly" && (
                          <span className="rounded-full bg-[#dff760] px-2 py-0.5 text-[10px] font-semibold text-[#1b1715]">
                            Save 17%
                          </span>
                        )}
                      </div>
                      <div className="font-mono-code text-2xl font-semibold mt-1">
                        {plan === "yearly" ? "$10/month" : "$12/month"}
                      </div>
                      <div className="text-[11px] text-[var(--app-ink-subtle)]">
                        {plan === "yearly" ? "Billed annually · $120/year" : "Cancel anytime"}
                      </div>
                    </button>
                  ))}
                </div>
                <Link href="/subscribe" className="inline-flex rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715]">
                  Continue with yearly
                </Link>
              </div>
            )}

            {/* 7. Import */}
            {slug === "import" && (
              <div className="space-y-4">
                <p className="text-xs text-[var(--app-ink-subtle)]">
                  Bring your work into Loopsii from other tools. Your original data stays untouched.
                </p>
                <div className="flex gap-1.5">
                  {(["available", "completed"] as const).map((t) => (
                    <button key={t} onClick={() => setImportTab(t)} className={cn("rounded-full px-3.5 py-1 text-xs font-medium capitalize", importTab === t ? "bg-[var(--app-surface-hover)] text-[var(--app-label-primary)]" : "text-[var(--app-ink-subtle)]")}>{t}</button>
                  ))}
                </div>

                {importTab === "available" ? (
                  <>
                    <div className={cardCls}>
                      <h2 className="text-sm font-semibold">CSV task importer</h2>
                      <textarea value={csvText} onChange={(e) => setCsvText(e.target.value)} rows={4} className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-3 font-mono-code text-xs" />
                      <div className="flex flex-wrap gap-2">
                        <button onClick={importCsv} className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]">Import CSV</button>
                        <button onClick={exportBackupJson} className="rounded-full border border-[var(--app-border-strong)] px-4 py-1.5 text-xs font-medium">Download JSON Backup</button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {THIRD_PARTY_IMPORTERS.map((tool) => (
                        <button
                          key={tool}
                          onClick={() => notify(`${tool} importer preview opened`)}
                          className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-3 text-xs font-medium text-[var(--app-label-primary)] hover:border-[#dff760]/60 transition"
                        >
                          {tool}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[var(--app-border-strong)] py-10 text-center text-xs text-[var(--app-ink-subtle)]">
                    No completed imports yet.
                  </div>
                )}
              </div>
            )}

            {/* 8. Glossary */}
            {slug === "glossary" && (
              <div className={cardCls}>
                <div>
                  <h2 className="text-sm font-semibold">Custom words</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)]">
                    Add names and terms to help Loopsii recognize and spell them correctly.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Term or client name" className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-xs" />
                  <input value={pronunciation} onChange={(e) => setPronunciation(e.target.value)} placeholder="Pronunciation" className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-xs" />
                  <button
                    onClick={async () => {
                      if (!term.trim()) return;
                      await patchSettings({ addGlossary: { term, pronunciation } }, "Term added");
                      setTerm("");
                      setPronunciation("");
                    }}
                    className="rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]"
                  >
                    Add
                  </button>
                </div>
                {state.glossaryTerms.length === 0 ? (
                  <p className="text-xs text-[var(--app-ink-subtle)]">
                    Nothing here yet — corrections you make on a transcript land here.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {state.glossaryTerms.map((g) => (
                      <span key={g.id} className="inline-flex items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1 text-xs">
                        <strong>{g.term}</strong>
                        {g.pronunciation && <span className="text-[var(--app-ink-subtle)]">({g.pronunciation})</span>}
                        <button onClick={() => patchSettings({ removeGlossaryId: g.id }, "Removed")} className="text-[var(--app-ink-subtle)] hover:text-[#f03a23]">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 9. Notifications */}
            {slug === "notifications" && (
              <>
                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">In-app notifications</h2>
                  <label className="flex items-center justify-between text-xs">
                    <div>
                      <div className="font-medium">New comments</div>
                      <div className="text-[var(--app-ink-subtle)]">When someone comments on something you shared.</div>
                    </div>
                    <input type="checkbox" checked={inAppComments} onChange={(e) => setInAppComments(e.target.checked)} />
                  </label>
                  <label className="flex items-center justify-between text-xs border-t border-[var(--app-border)] pt-3">
                    <div>
                      <div className="font-medium">Tasks due</div>
                      <div className="text-[var(--app-ink-subtle)]">When one of your tasks is due within the next day.</div>
                    </div>
                    <input type="checkbox" checked={inAppTasksDue} onChange={(e) => setInAppTasksDue(e.target.checked)} />
                  </label>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Email</h2>
                  <label className="flex items-center justify-between text-xs">
                    <div>
                      <div className="font-medium">New comments</div>
                      <div className="text-[var(--app-ink-subtle)]">One email per batch of new comments, never more than once an hour.</div>
                    </div>
                    <input type="checkbox" checked={emailComments} onChange={(e) => setEmailComments(e.target.checked)} />
                  </label>
                  <label className="flex items-center justify-between text-xs border-t border-[var(--app-border)] pt-3">
                    <div>
                      <div className="font-medium">Tips and news</div>
                      <div className="text-[var(--app-ink-subtle)]">Tips for using Loopsii and news about new features.</div>
                    </div>
                    <input type="checkbox" checked={emailTips} onChange={(e) => setEmailTips(e.target.checked)} />
                  </label>
                </div>

                <button
                  onClick={() =>
                    patchSettings({
                      workspace: {
                        notifications: {
                          ...state.workspace.notifications,
                          inAppComments,
                          inAppTasksDue,
                          emailComments,
                          emailTips,
                        },
                      },
                    }, "Notification settings saved")
                  }
                  className="rounded-full bg-[#dff760] px-5 py-2 text-xs font-semibold text-[#1b1715]"
                >
                  Save
                </button>
              </>
            )}

            {/* 10. API & MCP */}
            {slug === "api" && (
              <>
                <div className={cardCls}>
                  <div>
                    <h2 className="text-sm font-semibold flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-[#dff760]" /> Connect an AI assistant
                    </h2>
                    <p className="text-xs text-[var(--app-ink-subtle)] mt-0.5">
                      Use Loopsii from Claude, ChatGPT, Cursor or your terminal. Login happens in the browser; nothing to paste.
                    </p>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <div className="text-[11px] text-[var(--app-ink-subtle)] mb-1">Local MCP server URL</div>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2 font-mono-code">/api/mcp</code>
                        <button onClick={() => copyText(`${window.location.origin}/api/mcp`, "MCP URL")} className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1.5 font-medium"><Copy className="h-3 w-3" /> Copy</button>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--app-ink-subtle)] mb-1">Loopsii CLI (reference)</div>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2 font-mono-code text-[11px] truncate">
                          curl -fsSL https://app.loopsii.com/downloads/cli/install.sh | sh
                        </code>
                        <button onClick={() => copyText("curl -fsSL https://app.loopsii.com/downloads/cli/install.sh | sh", "CLI install command")} className="inline-flex items-center gap-1 rounded-full border border-[var(--app-border-strong)] px-3 py-1.5 font-medium"><Copy className="h-3 w-3" /> Copy</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">API keys</h2>
                  <div className="flex gap-2">
                    <input value={keyName} onChange={(e) => setKeyName(e.target.value)} placeholder="Key name (e.g. Cursor MCP)..." className="flex-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1.5 text-xs" />
                    <button
                      onClick={async () => {
                        if (!keyName.trim()) return;
                        const res = await fetch("/api/settings", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ createApiKeyName: keyName }),
                        });
                        const data = await res.json();
                        setCreatedSecret(data.createdKey ?? null);
                        setKeyName("");
                        await refresh();
                        notify("API key created", "success");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#dff760] px-4 py-1.5 text-xs font-semibold text-[#1b1715]"
                    >
                      <Key className="h-3.5 w-3.5" /> New key
                    </button>
                  </div>
                  {createdSecret && (
                    <div className="rounded-xl bg-black text-[#dff760] p-3 font-mono-code text-[11px] break-all">
                      {createdSecret}
                    </div>
                  )}
                  {state.apiKeys.length === 0 ? (
                    <p className="text-xs text-[var(--app-ink-subtle)]">
                      No keys yet — create one to drive Loopsii from the CLI or a script.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--app-border)]">
                      {state.apiKeys.map((k) => (
                        <div key={k.id} className="flex items-center justify-between py-2.5 text-xs">
                          <div>
                            <div className="font-semibold">{k.name}</div>
                            <div className="font-mono-code text-[var(--app-ink-subtle)]">{k.prefix}</div>
                          </div>
                          <button onClick={() => patchSettings({ revokeApiKeyId: k.id }, "Key revoked")} className="text-[var(--app-ink-subtle)] hover:text-[#f03a23]">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* 11. Apps & extensions */}
            {slug === "apps" && (
              <>
                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Desktop app</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)] leading-relaxed">
                    Record meetings on-device with zero bots joining your calls. Windows 11 64-bit beta — if SmartScreen appears, choose More info → Run anyway.
                  </p>
                  <button
                    onClick={() => notify("Desktop installer download is mocked in this clone")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#dff760] px-4 py-2 text-xs font-semibold text-[#1b1715]"
                  >
                    <Download className="h-3.5 w-3.5" /> Download for Windows
                  </button>
                </div>

                <div className={cardCls}>
                  <h2 className="text-sm font-semibold">Loopsii Companion</h2>
                  <p className="text-xs text-[var(--app-ink-subtle)] leading-relaxed">
                    Connect your browser meetings to Loopsii to automatically identify speakers and see who said what in your transcripts.
                  </p>
                  <button
                    onClick={() => notify("Chrome extension link is mocked in this clone")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--app-border-strong)] px-4 py-2 text-xs font-medium"
                  >
                    Add to Chrome
                  </button>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={async () => {
                      const res = await fetch("/api/state", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "reset" }),
                      });
                      if (res.ok) {
                        await refresh();
                        notify("Workspace reset to sample data", "success");
                      } else {
                        notify("Failed to reset workspace", "error");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--app-border)] px-3 py-1.5 text-[11px] text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
                  >
                    <RefreshCcw className="h-3 w-3" /> Reset Demo Data
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
