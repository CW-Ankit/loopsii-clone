import { NextRequest, NextResponse } from "next/server";
import { logActivity, mutateState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const updated = mutateState((s) => {
    const idx = s.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const prev = s.tasks[idx];
    const next = { ...prev };

    // Handle subtask & comment mutations cleanly
    if (body?.addSubtask) {
      next.subtasks = [
        ...(prev.subtasks ?? []),
        { id: makeToken("sub"), title: String(body.addSubtask), done: false },
      ];
      logActivity(s, {
        projectId: prev.projectId,
        verb: "added subtask on",
        targetType: "task",
        targetTitle: `${prev.title}: ${String(body.addSubtask)}`,
        href: "/tasks",
      });
    } else if (body?.toggleSubtaskId) {
      next.subtasks = (prev.subtasks ?? []).map((st) =>
        st.id === body.toggleSubtaskId ? { ...st, done: !st.done } : st
      );
    } else if (body?.removeSubtaskId) {
      next.subtasks = (prev.subtasks ?? []).filter(
        (st) => st.id !== body.removeSubtaskId
      );
    } else if (body?.addComment) {
      next.comments = [
        ...(prev.comments ?? []),
        {
          id: makeToken("cmt"),
          authorName: String(body.authorName ?? s.user.name),
          body: String(body.addComment),
          createdAt: new Date().toISOString(),
        },
      ];
      logActivity(s, {
        projectId: prev.projectId,
        verb: "commented on task",
        targetType: "task",
        targetTitle: prev.title,
        href: "/tasks",
      });
    } else {
      Object.assign(next, body, { id });
      if (body?.status && body.status !== prev.status) {
        logActivity(s, {
          projectId: next.projectId,
          verb: `moved task to ${String(body.status).replace("_", " ")}`,
          targetType: "task",
          targetTitle: next.title,
          href: "/tasks",
        });
      }
      if (typeof body?.isChangeRequest === "boolean" && body.isChangeRequest !== prev.isChangeRequest) {
        logActivity(s, {
          projectId: next.projectId,
          verb: body.isChangeRequest ? "marked task as Extra (CR)" : "marked task as In scope",
          targetType: "task",
          targetTitle: next.title,
          href: "/tasks",
        });
      }
    }

    s.tasks[idx] = next;
    return next;
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  mutateState((s) => {
    s.tasks = s.tasks.filter((t) => t.id !== id);
  });
  return NextResponse.json({ ok: true });
}
