import { NextRequest, NextResponse } from "next/server";
import { getState, mutateState } from "@/lib/store";
import { makeToken } from "@/lib/utils";

export async function GET() {
  const s = getState();
  return NextResponse.json({
    user: s.user,
    workspace: s.workspace,
    glossaryTerms: s.glossaryTerms,
    apiKeys: s.apiKeys,
    connectors: s.connectors,
    outboxEmails: s.outboxEmails,
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const result = mutateState((s) => {
    if (body?.workspace) {
      s.workspace = { ...s.workspace, ...body.workspace };
    }
    if (body?.user) {
      s.user = { ...s.user, ...body.user };
    }
    if (body?.toggleConnectorId) {
      s.connectors = s.connectors.map((c) =>
        c.id === body.toggleConnectorId
          ? {
              ...c,
              connected: !c.connected,
              lastSyncedAt: !c.connected ? new Date().toISOString() : c.lastSyncedAt,
            }
          : c
      );
    }
    if (body?.addGlossary?.term) {
      s.glossaryTerms.unshift({
        id: makeToken("gl"),
        term: String(body.addGlossary.term),
        pronunciation: String(body.addGlossary.pronunciation ?? ""),
        category: String(body.addGlossary.category ?? "term"),
      });
    }
    if (body?.removeGlossaryId) {
      s.glossaryTerms = s.glossaryTerms.filter((g) => g.id !== body.removeGlossaryId);
    }
    if (body?.createApiKeyName) {
      const secret = `lps_live_${makeToken("k").replace("k_", "")}`;
      s.apiKeys.unshift({
        id: makeToken("key"),
        name: String(body.createApiKeyName),
        prefix: `${secret.slice(0, 14)}...${secret.slice(-4)}`,
        lastUsedAt: null,
        createdAt: new Date().toISOString(),
      });
      return { createdKey: secret, workspace: s.workspace, apiKeys: s.apiKeys };
    }
    if (body?.revokeApiKeyId) {
      s.apiKeys = s.apiKeys.filter((k) => k.id !== body.revokeApiKeyId);
    }
    if (body?.importCsvTasks && Array.isArray(body.importCsvTasks)) {
      const projectId = String(body.importProjectId ?? s.projects[0]?.id ?? "");
      const existingTitles = new Set(s.tasks.map((t) => `${t.projectId}::${t.title.toLowerCase().trim()}`));
      let added = 0;
      let skipped = 0;
      for (const row of body.importCsvTasks as Array<{ title?: string; priority?: string }>) {
        const cleanTitle = row.title?.trim();
        if (!cleanTitle) continue;
        const key = `${projectId}::${cleanTitle.toLowerCase()}`;
        if (existingTitles.has(key)) {
          skipped++;
          continue;
        }
        existingTitles.add(key);
        s.tasks.unshift({
          id: makeToken("task"),
          projectId,
          phaseId: null,
          title: cleanTitle,
          description: "Imported via idempotent CSV wizard",
          status: "todo",
          priority: (["low", "medium", "high", "urgent"].includes(row.priority ?? "")
            ? row.priority
            : "medium") as "low" | "medium" | "high" | "urgent",
          dueDate: "",
          estimatedMinutes: 60,
          isChangeRequest: false,
          clientVisible: true,
          position: s.tasks.length,
          createdAt: new Date().toISOString(),
        });
        added++;
      }
      return {
        importResult: { added, skipped },
        user: s.user,
        workspace: s.workspace,
        glossaryTerms: s.glossaryTerms,
        apiKeys: s.apiKeys,
        connectors: s.connectors,
      };
    }
    if (body?.importBackupJson && typeof body.importBackupJson === "object") {
      const b = body.importBackupJson as {
        clients?: Array<{ name?: string; company?: string; email?: string }>;
        tasks?: Array<{ title?: string; priority?: string }>;
        meetings?: Array<{ title?: string; summary?: string; scheduledAt?: string }>;
      };
      let added = 0;
      let skipped = 0;
      const clientEmails = new Set(s.clients.map((c) => c.email.toLowerCase()));
      for (const c of b.clients ?? []) {
        const email = (c.email ?? "").trim().toLowerCase();
        if (!c.name?.trim() || (email && clientEmails.has(email))) {
          skipped++;
          continue;
        }
        if (email) clientEmails.add(email);
        s.clients.unshift({
          id: makeToken("cli"),
          name: c.name.trim(),
          company: (c.company ?? c.name).trim(),
          email: c.email ?? "",
          phone: "",
          website: "",
          status: "active",
          color: "#bce6fa",
          notes: "Imported backup",
          hourlyRateCents: s.workspace.defaultHourlyRateCents,
          createdAt: new Date().toISOString(),
        });
        added++;
      }
      const taskTitles = new Set(s.tasks.map((t) => t.title.toLowerCase().trim()));
      for (const t of b.tasks ?? []) {
        const title = t.title?.trim();
        if (!title || taskTitles.has(title.toLowerCase())) {
          skipped++;
          continue;
        }
        taskTitles.add(title.toLowerCase());
        s.tasks.unshift({
          id: makeToken("task"),
          projectId: s.projects[0]?.id ?? "",
          phaseId: null,
          title,
          description: "Imported backup",
          status: "todo",
          priority: "medium",
          dueDate: "",
          estimatedMinutes: 60,
          isChangeRequest: false,
          clientVisible: true,
          position: s.tasks.length,
          createdAt: new Date().toISOString(),
        });
        added++;
      }
      const meetingTitles = new Set(s.meetings.map((m) => m.title.toLowerCase().trim()));
      for (const m of b.meetings ?? []) {
        const title = m.title?.trim();
        if (!title || meetingTitles.has(title.toLowerCase())) {
          skipped++;
          continue;
        }
        meetingTitles.add(title.toLowerCase());
        s.meetings.unshift({
          id: makeToken("mtg"),
          clientId: null,
          projectId: s.projects[0]?.id ?? null,
          title,
          scheduledAt: m.scheduledAt ?? new Date().toISOString(),
          durationMinutes: 30,
          attendees: [],
          summary: m.summary ?? "",
          transcript: "",
          actionItems: [],
          brief: "",
          chatNotes: "",
          status: "completed",
          createdAt: new Date().toISOString(),
        });
        added++;
      }
      return {
        importResult: { added, skipped },
        user: s.user,
        workspace: s.workspace,
        glossaryTerms: s.glossaryTerms,
        apiKeys: s.apiKeys,
        connectors: s.connectors,
      };
    }
    return {
      user: s.user,
      workspace: s.workspace,
      glossaryTerms: s.glossaryTerms,
      apiKeys: s.apiKeys,
      connectors: s.connectors,
    };
  });
  return NextResponse.json(result);
}
