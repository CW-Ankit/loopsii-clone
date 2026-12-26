import { NextRequest, NextResponse } from "next/server";
import { getSession, requireApiSession } from "@/lib/auth";
import {
  logActivity,
  mutateWorkspaceState,
  resolveWorkspaceByShareToken,
} from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));

  // Allow client deliverable approval via verified shareToken OR authenticated owner
  let workspaceId: string | null = null;
  if (body?.shareToken) {
    const resolved = await resolveWorkspaceByShareToken(String(body.shareToken));
    if (resolved) workspaceId = resolved.workspaceId;
  }
  if (!workspaceId) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    workspaceId = session.workspaceId;
  }

  const { result: updated } = await mutateWorkspaceState(workspaceId, (s) => {
    const idx = s.deliverables.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const prev = s.deliverables[idx];
    const next = { ...prev };

    if (body?.addVersion) {
      const existing = prev.versions ?? [
        {
          id: makeToken("ver"),
          version: "v1",
          url: prev.url,
          fileName: prev.fileName,
          fileDataUrl: prev.fileDataUrl,
          note: "Initial delivery",
          createdAt: prev.createdAt,
        },
      ];
      const nextNum = existing.length + 1;
      const newVer = {
        id: makeToken("ver"),
        version: `v${nextNum}`,
        url: String(body.addVersion.url ?? prev.url),
        fileName: String(body.addVersion.fileName ?? ""),
        fileDataUrl: body.addVersion.fileDataUrl ? String(body.addVersion.fileDataUrl) : undefined,
        note: String(body.addVersion.note ?? `Version ${nextNum}`),
        createdAt: new Date().toISOString(),
      };
      next.versions = [newVer, ...existing];
      next.url = newVer.url;
      next.fileName = newVer.fileName || prev.fileName;
      if (newVer.fileDataUrl) next.fileDataUrl = newVer.fileDataUrl;
      next.status = "pending";
      logActivity(s, {
        projectId: prev.projectId,
        verb: `uploaded ${newVer.version} of`,
        targetType: "deliverable",
        targetTitle: prev.title,
      });
    } else {
      Object.assign(next, body, { id });
      delete (next as Record<string, unknown>).shareToken;
      if (body?.status && body.status !== prev.status) {
        logActivity(s, {
          projectId: prev.projectId,
          actorName: String(body?.actorName ?? "Client"),
          verb:
            body.status === "approved"
              ? "approved deliverable"
              : "requested changes on",
          targetType: "deliverable",
          targetTitle: prev.title,
        });
      }
    }

    s.deliverables[idx] = next;
    return next;
  });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await mutateWorkspaceState(session.workspaceId, (s) => {
    s.deliverables = s.deliverables.filter((d) => d.id !== id);
  });
  return NextResponse.json({ ok: true });
}
