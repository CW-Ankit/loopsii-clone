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
      for (const row of body.importCsvTasks as Array<{ title?: string; priority?: string }>) {
        if (!row.title?.trim()) continue;
        s.tasks.unshift({
          id: makeToken("task"),
          projectId,
          phaseId: null,
          title: row.title.trim(),
          description: "Imported via CSV wizard",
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
      }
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
