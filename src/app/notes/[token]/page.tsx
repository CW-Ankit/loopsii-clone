import { CheckCircle2 } from "lucide-react";
import { loadWorkspaceState, resolveWorkspaceByShareToken } from "@/lib/store";
import { BrandMark } from "@/components/BrandMark";

export const dynamic = "force-dynamic";

export default async function NotesTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const resolved = await resolveWorkspaceByShareToken(token);
  if (!resolved) {
    return <div className="p-10 text-center text-sm">Invalid or expired notes link.</div>;
  }
  const state = await loadWorkspaceState(resolved.workspaceId);
  const meeting =
    state.meetings.find((m) => m.id === resolved.targetId) ?? state.meetings[0];

  return (
    <div className="min-h-screen bg-[#f6f6f4] p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <BrandMark href="/" size="md" />
        {meeting && (
          <div className="rounded-3xl border border-[#e7e7e2] bg-white p-8 space-y-5">
            <div>
              <p className="font-hand text-xl text-[#666]">Shared Meeting Notes</p>
              <h1 className="text-2xl font-semibold">{meeting.title}</h1>
            </div>
            <div className="rounded-2xl bg-[#c4f041]/20 border border-[#9cc423]/50 p-5 text-sm leading-relaxed">
              {meeting.summary || meeting.brief}
            </div>
            {meeting.actionItems.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-semibold uppercase text-[#666]">
                  Action Items
                </h2>
                {meeting.actionItems.map((a) => (
                  <div key={a.id} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-[#6ea100]" />
                    <span>{a.text}</span>
                  </div>
                ))}
              </div>
            )}
            {meeting.transcript && (
              <div className="pt-4 border-t border-[#f0f0eb] space-y-2">
                <h2 className="text-xs font-semibold uppercase text-[#666]">
                  Transcript
                </h2>
                <p className="whitespace-pre-line font-mono-code text-xs text-[#555] leading-relaxed">
                  {meeting.transcript}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
