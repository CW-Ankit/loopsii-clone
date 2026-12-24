"use client";

import React from "react";
import Link from "next/link";
import { Activity } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";

export default function ActivityPage() {
  const { state } = useWorkspace();
  if (!state) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">Activity</h1>
        <p className="text-sm text-[#66665f]">
          Every client approval, invoice, task update, and recording in one timeline.
        </p>
      </div>
      <div className="rounded-2xl border border-[#e7e7e2] bg-white divide-y divide-[#f0f0eb]">
        {state.activityEvents.map((ev) => (
          <div key={ev.id} className="flex items-start gap-3 p-4">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#c4f041]/35">
              <Activity className="h-3.5 w-3.5 text-black" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-[#333]">
                <span className="font-semibold text-black">{ev.actorName}</span>{" "}
                {ev.verb}{" "}
                {ev.href ? (
                  <Link href={ev.href} className="font-semibold text-black underline">
                    {ev.targetTitle}
                  </Link>
                ) : (
                  <span className="font-semibold text-black">{ev.targetTitle}</span>
                )}
              </div>
              <div className="mt-0.5 text-[11px] font-mono-code text-[#888]">
                {new Date(ev.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
