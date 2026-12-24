"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";

const META: Record<string, { title: string; desc: string }> = {
  account: { title: "Account", desc: "Manage your profile name, email, and avatar." },
  calendars: { title: "Calendars (Mocked)", desc: "Google Calendar sync is simulated in this zero-budget prototype." },
  notifications: { title: "Notifications", desc: "Choose which events appear in your in-app Outbox and feed." },
  personalization: { title: "Personalization", desc: "Tune AI instructions for Ask Loopsii and meeting summaries." },
};

export default function SettingsSlugPage() {
  const { slug } = useParams<{ slug: string }>();
  const { state, refresh, notify } = useWorkspace();
  const [name, setName] = useState(state?.user.name ?? "");
  const [email, setEmail] = useState(state?.user.email ?? "");
  const [aiInstructions, setAiInstructions] = useState(
    state?.workspace.aiInstructions ?? ""
  );
  const [notifs, setNotifs] = useState(
    state?.workspace.notifications ?? {
      invoicePaid: true,
      clientApproved: true,
      meetingBriefReady: true,
      weeklyDigest: false,
    }
  );

  if (!state) return null;
  const info = META[slug] ?? {
    title: slug.charAt(0).toUpperCase() + slug.slice(1),
    desc: "Workspace preference panel.",
  };

  const save = async () => {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user: { name, email },
        workspace: { aiInstructions, notifications: notifs },
      }),
    });
    await refresh();
    notify(`${info.title} saved`, "success");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Link
        href="/settings"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666] hover:text-black"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Settings
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">{info.title}</h1>
        <p className="text-sm text-[#66665f]">{info.desc}</p>
      </div>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
        {slug === "account" && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-[#555]">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#555]">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {slug === "notifications" && (
          <div className="space-y-3">
            {(
              [
                ["invoicePaid", "Invoice paid alerts"],
                ["clientApproved", "Client deliverable approvals"],
                ["meetingBriefReady", "Pre-meeting brief ready"],
                ["weeklyDigest", "Weekly summary digest"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex items-center justify-between text-sm">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={notifs[k]}
                  onChange={(e) =>
                    setNotifs((prev) => ({ ...prev, [k]: e.target.checked }))
                  }
                />
              </label>
            ))}
          </div>
        )}

        {slug === "personalization" && (
          <div>
            <label className="text-xs font-medium text-[#555]">
              Custom AI Instructions (Ask Loopsii &amp; Call Summaries)
            </label>
            <textarea
              value={aiInstructions}
              onChange={(e) => setAiInstructions(e.target.value)}
              rows={5}
              className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 text-sm"
            />
          </div>
        )}

        {slug === "calendars" && (
          <p className="text-sm text-[#555]">
            External calendar OAuth is intentionally mocked in this prototype. Create
            upcoming client calls directly in{" "}
            <Link href="/meetings" className="underline font-semibold text-black">
              Meetings
            </Link>
            .
          </p>
        )}

        {!["account", "notifications", "personalization", "calendars"].includes(slug) && (
          <p className="text-sm text-[#555]">
            Manage this section from the main{" "}
            <Link href="/settings" className="underline font-semibold text-black">
              Settings Hub
            </Link>
            .
          </p>
        )}

        {["account", "notifications", "personalization"].includes(slug) && (
          <button
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-4 py-2 text-xs font-semibold text-black"
          >
            <Check className="h-3.5 w-3.5" /> Save Changes
          </button>
        )}
      </div>
    </div>
  );
}
