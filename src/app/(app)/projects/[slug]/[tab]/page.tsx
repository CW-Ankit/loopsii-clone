import { ProjectWorkspace } from "@/components/ProjectWorkspace";

export default async function ProjectTabPage({
  params,
}: {
  params: Promise<{ slug: string; tab: string }>;
}) {
  const { slug, tab } = await params;
  return <ProjectWorkspace slug={slug} activeTab={tab} />;
}
