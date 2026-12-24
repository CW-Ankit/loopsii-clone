import { NextRequest, NextResponse } from "next/server";
import { getState, mutateState } from "@/lib/store";
import { formatCurrency, makeToken } from "@/lib/utils";

const TOOLS = [
  {
    name: "search_workspace",
    description: "Search across clients, projects, tasks, documents, and meetings in Loopsii.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
    },
  },
  {
    name: "list_projects",
    description: "List all active projects in the workspace.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_tasks",
    description: "List tasks, optionally filtered by projectId or status.",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string" },
        status: { type: "string" },
      },
    },
  },
  {
    name: "create_task",
    description: "Create a new task inside a project.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        projectId: { type: "string" },
        priority: { type: "string" },
      },
      required: ["title"],
    },
  },
  {
    name: "get_meeting_notes",
    description: "Read summaries, action items, and transcripts for recent meetings.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_invoices",
    description: "List invoices with status and total amounts.",
    inputSchema: { type: "object", properties: {} },
  },
];

export async function GET() {
  return NextResponse.json({
    name: "loopsii-mcp",
    version: "1.0.0",
    transport: "streamable-http",
    tools: TOOLS,
  });
}

export async function POST(req: NextRequest) {
  const rpc = await req.json().catch(() => null);
  if (!rpc || rpc.jsonrpc !== "2.0") {
    return NextResponse.json(
      { jsonrpc: "2.0", error: { code: -32600, message: "Invalid JSON-RPC request" }, id: null },
      { status: 400 }
    );
  }

  const { method, params, id } = rpc;

  if (method === "initialize") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "loopsii-mcp", version: "1.0.0" },
      },
    });
  }

  if (method === "tools/list") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: { tools: TOOLS },
    });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments ?? {};
    const state = getState();
    let payload: unknown;

    switch (toolName) {
      case "search_workspace": {
        const q = String(args.query ?? "").toLowerCase();
        payload = {
          clients: state.clients.filter((c) => `${c.name} ${c.company}`.toLowerCase().includes(q)),
          projects: state.projects.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(q)),
          tasks: state.tasks.filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(q)),
          meetings: state.meetings.filter((m) => `${m.title} ${m.summary} ${m.transcript}`.toLowerCase().includes(q)),
        };
        break;
      }
      case "list_projects":
        payload = state.projects;
        break;
      case "list_tasks":
        payload = state.tasks.filter(
          (t) =>
            (!args.projectId || t.projectId === args.projectId) &&
            (!args.status || t.status === args.status)
        );
        break;
      case "create_task": {
        payload = mutateState((s) => {
          const item = {
            id: makeToken("task"),
            projectId: String(args.projectId ?? s.projects[0]?.id ?? ""),
            phaseId: null,
            title: String(args.title ?? "New task from MCP"),
            description: "Created via Loopsii MCP endpoint",
            status: "todo" as const,
            priority: (args.priority ?? "medium") as "low" | "medium" | "high" | "urgent",
            dueDate: "",
            estimatedMinutes: 60,
            isChangeRequest: false,
            clientVisible: true,
            position: s.tasks.length,
            createdAt: new Date().toISOString(),
          };
          s.tasks.unshift(item);
          return item;
        });
        break;
      }
      case "get_meeting_notes":
        payload = state.meetings.map((m) => ({
          id: m.id,
          title: m.title,
          status: m.status,
          summary: m.summary,
          actionItems: m.actionItems,
          transcript: m.transcript,
        }));
        break;
      case "list_invoices":
        payload = state.invoices.map((i) => ({
          id: i.id,
          number: i.number,
          status: i.status,
          total: formatCurrency(i.totalCents, i.currency),
          dueDate: i.dueDate,
        }));
        break;
      default:
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` },
        });
    }

    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] },
    });
  }

  return NextResponse.json({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  });
}
