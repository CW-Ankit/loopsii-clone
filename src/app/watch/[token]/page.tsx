import { Video } from "lucide-react";
import { loadWorkspaceState, resolveWorkspaceByShareToken } from "@/lib/store";
import { BrandMark } from "@/components/BrandMark";
import { formatDuration } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function WatchTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const resolved = await resolveWorkspaceByShareToken(token);
  if (!resolved) {
    return <div className="p-10 text-center text-sm">Invalid or expired recording link.</div>;
  }
  const state = await loadWorkspaceState(resolved.workspaceId);
  const rec =
    state.recordings.find((r) => r.id === resolved.targetId) ?? state.recordings[0];

  return (
    <div className="min-h-screen bg-[#f6f6f4] p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <BrandMark href="/" size="md" />
        {rec && (
          <div className="space-y-5">
            <div className="rounded-3xl bg-[#111] h-80 flex flex-col items-center justify-center gap-3 text-white">
              <Video className="h-12 w-12 text-[#c4f041]" />
              <div className="text-xl font-semibold">{rec.title}</div>
              <div className="font-mono-code text-xs text-white/70">
                {formatDuration(rec.durationSeconds)}
              </div>
            </div>
            <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-2">
              <h2 className="text-sm font-semibold">Summary</h2>
              <p className="text-sm text-[#444]">{rec.summary}</p>
            </div>
            <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-2">
              <h2 className="text-sm font-semibold">Transcript</h2>
              <p className="font-mono-code text-xs text-[#555] leading-relaxed">
                {rec.transcript}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
