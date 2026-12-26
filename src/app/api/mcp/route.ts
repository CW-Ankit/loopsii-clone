import { NextRequest, NextResponse } from "next/server";
import { verifyMcpAuth } from "@/lib/auth";
import {
  indexShareToken,
  loadWorkspaceState,
  logActivity,
  mutateWorkspaceState,
  pushOutboxEmail,
} from "@/lib/store";
import { formatCurrency, makeToken, slugify } from "@/lib/utils";
import type { TaskStatus } from "@/lib/types";

const TOOLS = [
  {
    name: "search_workspace",
    description: "Search across clients, projects, tasks, documents, and meetings in Loopsii.",
    inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
  },
  { name: "list_clients", description: "List all clients in the workspace.", inputSchema: { type: "object", properties: {} } },
  {
    name: "create_client",
    description: "Create a new client profile.",
    inputSchema: { type: "object", properties: { name: { type: "string" }, company: { type: "string" }, email: { type: "string" } }, required: ["name"] },
  },
  { name: "list_projects", description: "List all active projects in the workspace.", inputSchema: { type: "object", properties: {} } },
  {
    name: "create_project",
    description: "Create a new project.",
    inputSchema: { type: "object", properties: { name: { type: "string" }, clientId: { type: "string" }, description: { type: "string" } }, required: ["name"] },
  },
  {
    name: "list_tasks",
    description: "List tasks, optionally filtered by projectId or status.",
    inputSchema: { type: "object", properties: { projectId: { type: "string" }, status: { type: "string" } } },
  },
  {
    name: "create_task",
    description: "Create a new task inside a project.",
    inputSchema: { type: "object", properties: { title: { type: "string" }, projectId: { type: "string" }, priority: { type: "string" } }, required: ["title"] },
  },
  {
    name: "update_task_status",
    description: "Move a task to backlog, todo, in_progress, review, or done.",
    inputSchema: { type: "object", properties: { taskId: { type: "string" }, status: { type: "string" } }, required: ["taskId", "status"] },
  },
  {
    name: "start_timer",
    description: "Start the live workspace focus timer for a project/task.",
    inputSchema: { type: "object", properties: { projectId: { type: "string" }, description: { type: "string" } } },
  },
  { name: "stop_timer", description: "Stop the running timer and save it as a billable time entry.", inputSchema: { type: "object", properties: {} } },
  { name: "get_meeting_notes", description: "Read summaries, action items, pre-meeting briefs, and transcripts.", inputSchema: { type: "object", properties: {} } },
  { name: "list_invoices", description: "List invoices with status and total amounts.", inputSchema: { type: "object", properties: {} } },
  {
    name: "delete_task",
    description: "Delete a task (requires in-app human confirmation).",
    inputSchema: { type: "object", properties: { taskId: { type: "string" } }, required: ["taskId"] },
  },
  {
    name: "update_invoice_status",
    description: "Change an invoice status (requires in-app human confirmation).",
    inputSchema: { type: "object", properties: { invoiceId: { type: "string" }, status: { type: "string" } }, required: ["invoiceId", "status"] },
  },
];

export async function GET() {
  return NextResponse.json({
    name: "loopsii-mcp",
    version: "1.2.0",
    transport: "streamable-http",
    auth: "bearer-api-key-or-session",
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
        serverInfo: { name: "loopsii-mcp", version: "1.2.0" },
      },
    });
  }

  if (method === "tools/list") {
    return NextResponse.json({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  }

  // Require real session cookie OR valid SHA-256 hashed Bearer API key for all tool executions
  const session = await verifyMcpAuth(req);
  if (!session) {
    return NextResponse.json(
      { jsonrpc: "2.0", id, error: { code: -32001, message: "Unauthorized: pass a valid API key via Authorization: Bearer <key> or sign in." } },
      { status: 401 }
    );
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments ?? {};
    const wsId = session.workspaceId;
    const state = await loadWorkspaceState(wsId);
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
      case "list_clients":
        payload = state.clients;
        break;
      case "create_client": {
        const { result } = await mutateWorkspaceState(wsId, (s) => {
          const item = {
            id: makeToken("cli"),
            name: String(args.name),
            company: String(args.company ?? args.name),
            email: String(args.email ?? ""),
            phone: "",
            website: "",
            status: "active" as const,
            color: "#dff760",
            notes: "Created via MCP",
            hourlyRateCents: s.workspace.defaultHourlyRateCents,
            createdAt: new Date().toISOString(),
          };
          s.clients.unshift(item);
          logActivity(s, { verb: "created client via MCP", targetType: "client", targetTitle: item.company });
          return item;
        });
        payload = result;
        break;
      }
      case "list_projects":
        payload = state.projects;
        break;
      case "create_project": {
        const { result } = await mutateWorkspaceState(wsId, (s) => {
          const name = String(args.name);
          const now = new Date();
          const item = {
            id: makeToken("proj"),
            clientId: args.clientId ? String(args.clientId) : s.clients[0]?.id ?? null,
            name,
            slug: slugify(name) || makeToken("proj"),
            description: String(args.description ?? "Created via MCP"),
            status: "active" as const,
            color: "#bce6fa",
            billingType: "hourly" as const,
            budgetCents: 500000,
            hourlyRateCents: s.workspace.defaultHourlyRateCents,
            startDate: now.toISOString().slice(0, 10),
            dueDate: new Date(now.getTime() + 30 * 86_400_000).toISOString().slice(0, 10),
            portalEnabled: true,
            createdAt: now.toISOString(),
          };
          s.projects.unshift(item);
          logActivity(s, { projectId: item.id, verb: "created project via MCP", targetType: "project", targetTitle: item.name });
          return item;
        });
        payload = result;
        break;
      }
      case "list_tasks":
        payload = state.tasks.filter(
          (t) =>
            (!args.projectId || t.projectId === args.projectId) &&
            (!args.status || t.status === args.status)
        );
        break;
      case "create_task": {
        const { result } = await mutateWorkspaceState(wsId, (s) => {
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
        payload = result;
        break;
      }
      case "update_task_status": {
        const { result } = await mutateWorkspaceState(wsId, (s) => {
          const idx = s.tasks.findIndex((t) => t.id === args.taskId);
          if (idx === -1) return { error: "Task not found" };
          s.tasks[idx] = { ...s.tasks[idx], status: String(args.status) as TaskStatus };
          return s.tasks[idx];
        });
        payload = result;
        break;
      }
      case "start_timer": {
        const { result } = await mutateWorkspaceState(wsId, (s) => {
          s.activeTimer = {
            projectId: String(args.projectId ?? s.projects[0]?.id ?? ""),
            taskId: null,
            description: String(args.description ?? "MCP focus session"),
            startedAt: new Date().toISOString(),
          };
          return s.activeTimer;
        });
        payload = result;
        break;
      }
      case "stop_timer": {
        const { result } = await mutateWorkspaceState(wsId, (s) => {
          if (!s.activeTimer) return { message: "No active timer running" };
          const started = new Date(s.activeTimer.startedAt);
          const ended = new Date();
          const entry = {
            id: makeToken("te"),
            projectId: s.activeTimer.projectId,
            taskId: s.activeTimer.taskId,
            description: s.activeTimer.description,
            startedAt: started.toISOString(),
            endedAt: ended.toISOString(),
            durationSeconds: Math.max(60, Math.floor((ended.getTime() - started.getTime()) / 1000)),
            billable: true,
            invoicedId: null,
            hourlyRateCents: s.workspace.defaultHourlyRateCents,
            createdAt: ended.toISOString(),
          };
          s.timeEntries.unshift(entry);
          s.activeTimer = null;
          return entry;
        });
        payload = result;
        break;
      }
      case "get_meeting_notes":
        payload = state.meetings.map((m) => ({
          id: m.id,
          title: m.title,
          status: m.status,
          brief: m.brief,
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
      case "delete_task": {
        const task = state.tasks.find((t) => t.id === args.taskId);
        if (!task) {
          payload = { error: "Task not found" };
          break;
        }
        const token = makeToken("cfm");
        const summary = `Delete task "${task.title}"`;
        const { result } = await mutateWorkspaceState(wsId, (s) => {
          if (!s.pendingConfirmations) s.pendingConfirmations = [];
          s.pendingConfirmations.unshift({
            token,
            toolName: "delete_task",
            summary,
            args: { taskId: task.id },
            status: "pending",
            createdAt: new Date().toISOString(),
          });
          pushOutboxEmail(s, {
            toEmail: s.user.email,
            subject: `Confirm MCP Action: ${summary}`,
            body: `An AI agent requested to ${summary}. Review and approve or reject in Loopsii.`,
            actionUrl: `/confirm/${token}`,
          });
          return { requiresConfirmation: true, token, confirmUrl: `/confirm/${token}`, summary };
        });
        await indexShareToken({ workspaceId: wsId, token, kind: "confirm", targetId: task.id, label: summary });
        payload = result;
        break;
      }
      case "update_invoice_status": {
        const inv = state.invoices.find((i) => i.id === args.invoiceId);
        if (!inv) {
          payload = { error: "Invoice not found" };
          break;
        }
        const token = makeToken("cfm");
        const summary = `Mark invoice ${inv.number} as ${String(args.status)}`;
        const { result } = await mutateWorkspaceState(wsId, (s) => {
          if (!s.pendingConfirmations) s.pendingConfirmations = [];
          s.pendingConfirmations.unshift({
            token,
            toolName: "update_invoice_status",
            summary,
            args: { invoiceId: inv.id, status: String(args.status) },
            status: "pending",
            createdAt: new Date().toISOString(),
          });
          pushOutboxEmail(s, {
            toEmail: s.user.email,
            subject: `Confirm MCP Action: ${summary}`,
            body: `An AI agent requested to ${summary}. Review and approve or reject in Loopsii.`,
            actionUrl: `/confirm/${token}`,
          });
          return { requiresConfirmation: true, token, confirmUrl: `/confirm/${token}`, summary };
        });
        await indexShareToken({ workspaceId: wsId, token, kind: "confirm", targetId: inv.id, label: summary });
        payload = result;
        break;
      }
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
