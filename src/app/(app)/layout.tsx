import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { loadWorkspaceState } from "@/lib/store";
import { WorkspaceProvider } from "@/components/WorkspaceProvider";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  const initialState = await loadWorkspaceState(session.workspaceId);
  return (
    <WorkspaceProvider initialState={initialState}>
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}
