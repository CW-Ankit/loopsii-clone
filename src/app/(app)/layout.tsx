import { getState } from "@/lib/store";
import { WorkspaceProvider } from "@/components/WorkspaceProvider";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialState = getState();
  return (
    <WorkspaceProvider initialState={initialState}>
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}
