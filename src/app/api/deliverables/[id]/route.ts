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
    const idx = s.deliverables.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    const prev = s.deliverables[idx];
    const next = { ...prev };

    // Add a new version entry (file upload or URL update)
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
  const { id } = await params;
  mutateState((s) => {
    s.deliverables = s.deliverables.filter((d) => d.id !== id);
  });
  return NextResponse.json({ ok: true });
}
