import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const CLIENTS = [
  { slug: "claude", name: "Claude", desc: "claude.ai, the desktop app and mobile" },
  { slug: "claude-code", name: "Claude Code", desc: "One command in your terminal" },
  { slug: "codex", name: "Codex", desc: "CLI, desktop app and IDE extension" },
  { slug: "chatgpt", name: "ChatGPT", desc: "Developer mode, deep research included" },
  { slug: "cursor", name: "Cursor & VS Code", desc: "One-click MCP install config" },
];

export default function ConnectHubPage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <MarketingHeader />
      <main className="mx-auto max-w-4xl px-6 py-20 space-y-10">
        <div className="space-y-3">
          <Link href="/" className="text-xs text-[#666] hover:text-black">
            ← Back to Loopsii
          </Link>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-[-0.03em]">
            Connect your AI assistant
          </h1>
          <p className="text-base text-[#555] max-w-2xl">
            Your projects, clients, tasks, hours, meetings and documents — readable
            and editable via the live MCP server at{" "}
            <code className="font-mono-code text-sm bg-[#f2f2ee] px-2 py-0.5 rounded">
              /api/mcp
            </code>
            .
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {CLIENTS.map((c) => (
            <Link
              key={c.slug}
              href={`/connect/${c.slug}`}
              className="group rounded-3xl border border-[#e7e7e2] bg-[#fafaf8] p-6 hover:border-black transition flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-lg font-semibold group-hover:underline">
                  {c.name}
                </div>
                <div className="text-xs text-[#666] mt-0.5">{c.desc}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#888] group-hover:text-black" />
            </Link>
          ))}
        </div>

        <div className="rounded-3xl border border-[#9cc423] bg-[#c4f041]/25 p-6 space-y-2">
          <h2 className="text-sm font-semibold">What your assistant can do</h2>
          <ul className="text-xs text-[#2b3800] space-y-1.5 list-disc pl-5">
            <li>Search clients, projects, tasks, documents, and meetings</li>
            <li>Read meeting summaries and full call transcripts</li>
            <li>Create new tasks without risking destructive deletes</li>
            <li>Check invoice statuses and open balances</li>
          </ul>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
