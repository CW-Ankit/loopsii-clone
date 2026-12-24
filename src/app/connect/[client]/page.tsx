import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

const GUIDES: Record<
  string,
  { title: string; subtitle: string; snippet: string; steps: string[] }
> = {
  claude: {
    title: "Connect Claude to Loopsii",
    subtitle: "Use Loopsii inside claude.ai, Desktop, and mobile.",
    snippet: `{
  "mcpServers": {
    "loopsii": {
      "url": "http://localhost:3000/api/mcp"
    }
  }
}`,
    steps: [
      "Open Claude Settings → Connectors / MCP Servers.",
      "Add the Loopsii server URL pointing to /api/mcp.",
      "Approve access on the /oauth/authorize consent screen.",
    ],
  },
  "claude-code": {
    title: "Connect Claude Code",
    subtitle: "One command in your terminal.",
    snippet: `claude mcp add --transport http loopsii http://localhost:3000/api/mcp`,
    steps: [
      "Run the command above in your terminal.",
      "Start a Claude Code session and ask: 'List my active Loopsii projects'.",
    ],
  },
  codex: {
    title: "Connect Codex",
    subtitle: "CLI, desktop app, and IDE extension.",
    snippet: `[mcp_servers.loopsii]
url = "http://localhost:3000/api/mcp"`,
    steps: [
      "Add the block above to your Codex configuration.",
      "Restart Codex and verify the loopsii tools appear.",
    ],
  },
  chatgpt: {
    title: "Connect ChatGPT",
    subtitle: "Developer mode and deep research.",
    snippet: `Server URL: https://your-deployment.vercel.app/api/mcp
Auth: OAuth (/oauth/authorize)`,
    steps: [
      "Enable Developer mode in ChatGPT settings.",
      "Add a new custom MCP connector using your deployed /api/mcp URL.",
      "Complete the consent flow.",
    ],
  },
  cursor: {
    title: "Connect Cursor & VS Code",
    subtitle: "Query clients, tasks, and meeting transcripts right inside your editor.",
    snippet: `{
  "mcpServers": {
    "loopsii": {
      "url": "http://localhost:3000/api/mcp"
    }
  }
}`,
    steps: [
      "Open Cursor Settings → MCP or .cursor/mcp.json.",
      "Paste the JSON configuration above and save.",
      "Reload MCP servers to inspect all 6 Loopsii tools.",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(GUIDES).map((client) => ({ client }));
}

export default async function ConnectGuidePage({
  params,
}: {
  params: Promise<{ client: string }>;
}) {
  const { client } = await params;
  const guide = GUIDES[client] ?? GUIDES.claude;

  return (
    <div className="min-h-screen bg-white text-black">
      <MarketingHeader />
      <main className="mx-auto max-w-3xl px-6 py-20 space-y-8">
        <Link href="/connect" className="text-xs text-[#666] hover:text-black">
          ← All AI assistants
        </Link>
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold tracking-[-0.03em]">
            {guide.title}
          </h1>
          <p className="text-base text-[#555]">{guide.subtitle}</p>
        </div>

        <pre className="rounded-2xl bg-black text-[#c4f041] p-5 font-mono-code text-xs overflow-x-auto leading-relaxed">
          {guide.snippet}
        </pre>

        <ol className="space-y-3 text-sm text-[#333] list-decimal pl-5">
          {guide.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>

        <Link
          href="/oauth/authorize"
          className="inline-flex rounded-xl bg-[#c4f041] px-5 py-2.5 text-sm font-semibold text-black"
        >
          Preview OAuth Consent Screen
        </Link>
      </main>
      <MarketingFooter />
    </div>
  );
}
