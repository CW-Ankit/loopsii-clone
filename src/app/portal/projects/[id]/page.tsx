import { getState } from "@/lib/store";
import { ClientPortalProject } from "@/components/ClientPortalProject";

export const dynamic = "force-dynamic";

export default async function PortalProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClientPortalProject initialState={getState()} projectId={id} />;
}
