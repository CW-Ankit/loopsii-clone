import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { loadWorkspaceState } from "@/lib/store";
import { ClientPortalProject } from "@/components/ClientPortalProject";

export const dynamic = "force-dynamic";

export default async function PortalProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const state = await loadWorkspaceState(session.workspaceId);
  return <ClientPortalProject initialState={state} projectId={id} />;
}
