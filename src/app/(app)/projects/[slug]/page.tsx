import { ProjectWorkspace } from "@/components/ProjectWorkspace";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProjectWorkspace slug={slug} activeTab="tasks" />;
}
