import { getState } from "@/lib/store";
import { ClientPortalProject } from "@/components/ClientPortalProject";

export const dynamic = "force-dynamic";

export default async function SharedTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const state = getState();
  const st = state.shareTokens.find((t) => t.token === token);
  const projectId = st?.targetId ?? state.projects[0]?.id ?? "";
  return <ClientPortalProject initialState={state} projectId={projectId} />;
}
