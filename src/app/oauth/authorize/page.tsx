"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function OAuthAuthorizePage() {
  const [approved, setApproved] = useState(false);

  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-[#e7e7e2] bg-white p-8 space-y-5 shadow-sm">
        <BrandMark href="/" size="md" />
        {!approved ? (
          <>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-5 w-5 text-[#6ea100]" />
              Authorize MCP AI Assistant
            </div>
            <p className="text-sm text-[#555] leading-relaxed">
              This assistant is requesting access to your Loopsii workspace via{" "}
              <code className="font-mono-code text-xs bg-[#f2f2ee] px-1.5 py-0.5 rounded">
                /api/mcp
              </code>{" "}
              to read projects, tasks, meetings, and create new tasks. It cannot delete items.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setApproved(true)}
                className="flex-1 rounded-xl bg-[#c4f041] py-2.5 text-sm font-semibold text-black"
              >
                Allow Access
              </button>
              <Link
                href="/dashboard"
                className="rounded-xl border border-[#e7e7e2] px-4 py-2.5 text-sm font-medium"
              >
                Cancel
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center space-y-3 py-2">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#6ea100]" />
            <h1 className="text-lg font-semibold">Access granted</h1>
            <p className="text-xs text-[#666]">
              You can now return to Claude, Cursor, Codex, or ChatGPT.
            </p>
            <Link
              href="/settings"
              className="inline-flex rounded-xl bg-black px-4 py-2 text-xs font-semibold text-white"
            >
              Manage API Keys
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
