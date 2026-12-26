import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { loadWorkspaceState } from "@/lib/store";
import { BrandMark } from "@/components/BrandMark";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function PortalHomePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const state = await loadWorkspaceState(session.workspaceId);
  const visibleProjects = state.projects.filter((p) => p.portalEnabled);

  return (
    <div className="min-h-screen bg-[#f6f6f4] p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <BrandMark href="/" size="md" />
          <Link
            href="/dashboard"
            className="rounded-xl border border-[#e7e7e2] bg-white px-3.5 py-2 text-xs font-medium hover:border-black"
          >
            Back to Freelancer Workspace
          </Link>
        </header>

        <div className="space-y-1">
          <p className="font-hand text-xl text-[#66665f]">Client Portal</p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em]">
            {state.workspace.name}
          </h1>
          <p className="text-sm text-[#66665f]">
            Review milestones, approve deliverables, sign agreements, and download invoices.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleProjects.map((p) => {
            const client = state.clients.find((c) => c.id === p.clientId);
            const delivCount = state.deliverables.filter(
              (d) => d.projectId === p.id
            ).length;
            return (
              <Link
                key={p.id}
                href={`/portal/projects/${p.id}`}
                className="group rounded-3xl border border-[#e7e7e2] bg-white p-6 hover:border-black transition space-y-4"
              >
                <div className="flex items-center justify-between">
                  <StatusBadge value={p.status} />
                  <ArrowUpRight className="h-4 w-4 text-[#888] group-hover:text-black" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold group-hover:underline">
                    {p.name}
                  </h2>
                  <p className="text-xs text-[#66665f]">{client?.company}</p>
                  <p className="mt-2 text-xs text-[#555] line-clamp-2">
                    {p.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#f0f0eb] flex justify-between text-xs text-[#666]">
                  <span>{delivCount} deliverable(s)</span>
                  <span className="font-mono-code">Due {p.dueDate}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
