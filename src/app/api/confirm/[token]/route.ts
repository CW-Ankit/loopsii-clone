import { NextRequest, NextResponse } from "next/server";
import { getState, logActivity, mutateState } from "@/lib/store";
import type { InvoiceStatus } from "@/lib/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const item = (getState().pendingConfirmations ?? []).find((c) => c.token === token);
  if (!item) return NextResponse.json({ error: "Confirmation not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const body = await req.json().catch(() => ({}));
  const decision = body?.decision === "reject" ? "reject" : "approve";

  const result = mutateState((s) => {
    const list = s.pendingConfirmations ?? [];
    const idx = list.findIndex((c) => c.token === token);
    if (idx === -1) return { error: "Not found", status: 404 as const };
    const item = list[idx];
    if (item.status !== "pending") return { item, alreadyResolved: true };

    item.resolvedAt = new Date().toISOString();
    if (decision === "reject") {
      item.status = "rejected";
      logActivity(s, {
        verb: "rejected MCP action",
        targetType: "mcp",
        targetTitle: item.summary,
      });
      return { item };
    }

    // Execute approved destructive/sensitive MCP tool
    if (item.toolName === "delete_task") {
      const taskId = String(item.args.taskId ?? "");
      s.tasks = s.tasks.filter((t) => t.id !== taskId);
    } else if (item.toolName === "update_invoice_status") {
      const invId = String(item.args.invoiceId ?? "");
      const status = String(item.args.status ?? "sent") as InvoiceStatus;
      s.invoices = s.invoices.map((inv) =>
        inv.id === invId
          ? {
              ...inv,
              status,
              paidAt: status === "paid" ? new Date().toISOString() : inv.paidAt,
            }
          : inv
      );
    }
    item.status = "approved";
    logActivity(s, {
      verb: "approved MCP action",
      targetType: "mcp",
      targetTitle: item.summary,
    });
    return { item };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result);
}
