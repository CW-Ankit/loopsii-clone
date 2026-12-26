import { loadWorkspaceState, resolveWorkspaceByShareToken } from "@/lib/store";
import { ClientPortalProject } from "@/components/ClientPortalProject";

export const dynamic = "force-dynamic";

export default async function SharedTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const resolved = await resolveWorkspaceByShareToken(token);
  if (!resolved) {
    return <div className="p-10 text-center text-sm">Invalid or expired share link.</div>;
  }
  const state = await loadWorkspaceState(resolved.workspaceId);
  const projectId = resolved.targetId || state.projects[0]?.id || "";
  return <ClientPortalProject initialState={state} projectId={projectId} />;
}
