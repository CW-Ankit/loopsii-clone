import Link from "next/link";
import { redirect } from "next/navigation";
import { Video } from "lucide-react";
import { getSession } from "@/lib/auth";
import { loadWorkspaceState, resolveWorkspaceByShareToken } from "@/lib/store";
import { formatDuration } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RecordingTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const resolved = await resolveWorkspaceByShareToken(token);
  const session = await getSession();
  const wsId = resolved?.workspaceId ?? session?.workspaceId;
  if (!wsId) redirect("/login");
  const state = await loadWorkspaceState(wsId);
  const rec =
    state.recordings.find((r) => r.id === resolved?.targetId) ?? state.recordings[0];

  return (
    <div className="space-y-6 max-w-4xl">
      <Link href="/recordings" className="text-xs font-medium text-[#666] hover:text-black">
        ← Back to Recordings
      </Link>
      {rec && (
        <>
          <div className="rounded-3xl bg-[#111] h-72 flex flex-col items-center justify-center gap-3 text-white">
            <Video className="h-12 w-12 text-[#c4f041]" />
            <div className="text-lg font-semibold">{rec.title}</div>
            <div className="font-mono-code text-xs text-white/70">
              {formatDuration(rec.durationSeconds)} · token: {token}
            </div>
          </div>
          <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-2">
            <h2 className="text-sm font-semibold">Transcript</h2>
            <p className="font-mono-code text-xs text-[#555] leading-relaxed whitespace-pre-line">
              {rec.transcript}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
