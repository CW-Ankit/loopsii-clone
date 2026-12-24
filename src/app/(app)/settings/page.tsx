"use client";

import React, { useState } from "react";
import { Key, RefreshCcw, Trash2, Upload } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";

const SETTINGS_TABS = [
  "workspace",
  "business",
  "billing",
  "apps",
  "api",
  "glossary",
  "import",
] as const;

export default function SettingsPage() {
  const { state, refresh, notify } = useWorkspace();
  const [tab, setTab] = useState<(typeof SETTINGS_TABS)[number]>("workspace");
  const [wsName, setWsName] = useState(state?.workspace.name ?? "");
  const [goal, setGoal] = useState(
    String((state?.workspace.monthlyIncomeGoalCents ?? 1200000) / 100)
  );
  const [bizName, setBizName] = useState(state?.workspace.businessName ?? "");
  const [bizAddress, setBizAddress] = useState(state?.workspace.businessAddress ?? "");
  const [keyName, setKeyName] = useState("");
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);
  const [term, setTerm] = useState("");
  const [pronunciation, setPronunciation] = useState("");
  const [csvText, setCsvText] = useState(
    "title,priority\nAudit homepage contrast,high\nSend sprint recap,medium"
  );

  if (!state) return null;

  const saveWorkspace = async () => {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workspace: {
          name: wsName,
          monthlyIncomeGoalCents: Math.round(Number(goal || 0) * 100),
          businessName: bizName,
          businessAddress: bizAddress,
        },
      }),
    });
    await refresh();
    notify("Settings saved", "success");
  };

  const importCsv = async () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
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
    const added = data?.importResult?.added ?? rows.length;
    const skipped = data?.importResult?.skipped ?? 0;
    notify(`Imported ${added} task(s), skipped ${skipped} duplicate(s)`, "success");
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

  const importBackupFile = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ importBackupJson: parsed }),
      });
      const data = await res.json().catch(() => ({}));
      await refresh();
      const added = data?.importResult?.added ?? 0;
      const skipped = data?.importResult?.skipped ?? 0;
      notify(`Backup imported: ${added} added, ${skipped} duplicate(s) skipped`, "success");
    } catch {
      notify("Invalid JSON backup file", "error");
    }
  };

  const resetDemo = async () => {
    await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    await refresh();
    notify("Demo workspace reset", "success");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Settings</h1>
          <p className="text-sm text-[#66665f]">
            Workspace preferences, mock billing, MCP API keys, glossary &amp; CSV importer.
          </p>
        </div>
        <button
          onClick={resetDemo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-xs font-medium hover:border-black"
        >
          <RefreshCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </button>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-[#e7e7e2]">
        {SETTINGS_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-2.5 text-xs font-semibold capitalize border-b-2 transition ${
              tab === t
                ? "border-black text-black"
                : "border-transparent text-[#66665f] hover:text-black"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "workspace" && (
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[#555]">Workspace Name</label>
              <input
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#555]">
                Monthly Income Goal (USD)
              </label>
              <input
                type="number"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm font-mono-code"
              />
            </div>
          </div>
          <button
            onClick={saveWorkspace}
            className="rounded-xl bg-[#c4f041] px-5 py-2 text-xs font-semibold text-black"
          >
            Save Workspace
          </button>
        </div>
      )}

      {tab === "business" && (
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-[#555]">Legal Business Name</label>
            <input
              value={bizName}
              onChange={(e) => setBizName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#555]">Invoice Address</label>
            <input
              value={bizAddress}
              onChange={(e) => setBizAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={saveWorkspace}
            className="rounded-xl bg-black px-5 py-2 text-xs font-semibold text-white"
          >
            Save Business Info
          </button>
        </div>
      )}

      {tab === "billing" && (
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Loopsii All-in-One Plan (Simulated)</h2>
              <p className="text-xs text-[#666]">
                Mock subscription controls — zero real billing or Stripe keys needed.
              </p>
            </div>
            <StatusBadge value="active" label={state.workspace.plan} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["monthly", "yearly"] as const).map((plan) => (
              <button
                key={plan}
                onClick={async () => {
                  await fetch("/api/settings", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ workspace: { plan } }),
                  });
                  await refresh();
                  notify(`Switched mock plan to ${plan}`, "success");
                }}
                className={`rounded-2xl border p-4 text-left transition ${
                  state.workspace.plan === plan
                    ? "border-black bg-[#c4f041]/25"
                    : "border-[#e7e7e2] bg-[#fafaf8]"
                }`}
              >
                <div className="text-sm font-semibold capitalize">{plan} plan</div>
                <div className="font-mono-code text-xl font-semibold mt-1">
                  {plan === "monthly" ? "$12 / mo" : "$10 / mo"}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === "apps" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#9cc423] bg-[#c4f041]/20 p-5 space-y-2">
            <h2 className="text-sm font-semibold">Live MCP Server Endpoint</h2>
            <p className="text-xs text-[#3b4d00]">
              Point Claude, Cursor, Codex, or ChatGPT to this URL (JSON-RPC 2.0):
            </p>
            <code className="block rounded-xl bg-white border border-[#e7e7e2] px-3 py-2 font-mono-code text-xs">
              /api/mcp
            </code>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {state.connectors.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-[#e7e7e2] bg-white p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div className="text-xs text-[#666]">{c.description}</div>
                </div>
                <button
                  onClick={async () => {
                    await fetch("/api/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ toggleConnectorId: c.id }),
                    });
                    await refresh();
                    notify(`${c.name} ${c.connected ? "disconnected" : "connected (mock)"}`);
                  }}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    c.connected
                      ? "bg-[#c4f041] text-black"
                      : "border border-[#e7e7e2] bg-[#fafaf8] text-[#444]"
                  }`}
                >
                  {c.connected ? "Connected" : "Connect"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "api" && (
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
          <div className="flex gap-2">
            <input
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="Key name (e.g. Cursor MCP)..."
              className="flex-1 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            />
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black"
            >
              <Key className="h-3.5 w-3.5" /> Generate Key
            </button>
          </div>
          {createdSecret && (
            <div className="rounded-xl bg-black text-[#c4f041] p-3 font-mono-code text-xs break-all">
              New key (copy now): {createdSecret}
            </div>
          )}
          <div className="divide-y divide-[#f0f0eb]">
            {state.apiKeys.map((k) => (
              <div key={k.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <div className="font-semibold">{k.name}</div>
                  <div className="font-mono-code text-xs text-[#666]">{k.prefix}</div>
                </div>
                <button
                  onClick={async () => {
                    await fetch("/api/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ revokeApiKeyId: k.id }),
                    });
                    await refresh();
                  }}
                  className="text-[#888] hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "glossary" && (
        <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Client or domain term"
              className="flex-1 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            />
            <input
              value={pronunciation}
              onChange={(e) => setPronunciation(e.target.value)}
              placeholder="Pronunciation"
              className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
            />
            <button
              onClick={async () => {
                if (!term.trim()) return;
                await fetch("/api/settings", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ addGlossary: { term, pronunciation } }),
                });
                setTerm("");
                setPronunciation("");
                await refresh();
              }}
              className="rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white"
            >
              Add Term
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {state.glossaryTerms.map((g) => (
              <span
                key={g.id}
                className="inline-flex items-center gap-2 rounded-full border border-[#e7e7e2] bg-[#fafaf8] px-3 py-1 text-xs"
              >
                <strong>{g.term}</strong>
                {g.pronunciation && <span className="text-[#777]">({g.pronunciation})</span>}
                <button
                  onClick={async () => {
                    await fetch("/api/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ removeGlossaryId: g.id }),
                    });
                    await refresh();
                  }}
                  className="text-[#999] hover:text-black"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {tab === "import" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
            <div>
              <h2 className="text-sm font-semibold">Idempotent CSV Task Importer</h2>
              <p className="text-xs text-[#666]">
                Paste CSV rows (`title,priority`) — import twice and duplicates are automatically skipped.
              </p>
            </div>
            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              rows={5}
              className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 font-mono-code text-xs"
            />
            <button
              onClick={importCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black"
            >
              <Upload className="h-3.5 w-3.5" /> Import Tasks (No Duplicates)
            </button>
          </div>

          <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-3">
            <div>
              <h2 className="text-sm font-semibold">Full Workspace JSON Backup &amp; Restore</h2>
              <p className="text-xs text-[#666]">
                Export clients, tasks, meetings, and time entries or re-import without creating duplicates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportBackupJson}
                className="rounded-xl border border-[#e7e7e2] bg-white px-4 py-2 text-xs font-semibold hover:border-black"
              >
                Download JSON Backup
              </button>
              <label className="cursor-pointer rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white">
                Import JSON Backup
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importBackupFile(f);
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
