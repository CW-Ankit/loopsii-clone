"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { cn } from "@/lib/utils";

export default function SubscribePage() {
  const { state, refresh, notify } = useWorkspace();
  const [selected, setSelected] = useState<"yearly" | "monthly">("yearly");
  const [promo, setPromo] = useState("");
  const [showPromo, setShowPromo] = useState(false);

  if (!state) return null;

  const activate = async () => {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { plan: selected } }),
    });
    await refresh();
    notify(`Activated ${selected} plan (simulated)`, "success");
  };

  return (
    <div className="mx-auto max-w-2xl py-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--app-label-primary)]">
          Keep full access to Loopsii
        </h1>
        <p className="text-sm text-[var(--app-ink-subtle)]">
          You won&apos;t be charged until your trial ends. (Simulated — no Stripe keys needed.)
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          onClick={() => setSelected("yearly")}
          className={cn(
            "rounded-2xl border p-5 text-left transition space-y-2",
            selected === "yearly"
              ? "border-[#dff760] bg-[#dff760]/10"
              : "border-[var(--app-border)] bg-[var(--app-surface-secondary)]"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--app-label-primary)]">Yearly</span>
            <span className="rounded-full bg-[#dff760] px-2 py-0.5 text-[10px] font-semibold text-[#1b1715]">
              Save 17%
            </span>
          </div>
          <div className="font-mono-code text-3xl font-semibold text-[var(--app-label-primary)]">
            $10<span className="text-sm font-normal text-[var(--app-ink-subtle)]">/month</span>
          </div>
          <div className="text-xs text-[var(--app-ink-subtle)]">Billed annually · $120/year</div>
        </button>

        <button
          onClick={() => setSelected("monthly")}
          className={cn(
            "rounded-2xl border p-5 text-left transition space-y-2",
            selected === "monthly"
              ? "border-[#dff760] bg-[#dff760]/10"
              : "border-[var(--app-border)] bg-[var(--app-surface-secondary)]"
          )}
        >
          <div className="text-sm font-semibold text-[var(--app-label-primary)]">Monthly</div>
          <div className="font-mono-code text-3xl font-semibold text-[var(--app-label-primary)]">
            $12<span className="text-sm font-normal text-[var(--app-ink-subtle)]">/month</span>
          </div>
          <div className="text-xs text-[var(--app-ink-subtle)]">Cancel anytime</div>
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] p-5 space-y-2.5 text-xs text-[var(--app-ink-muted)]">
        {[
          "Unlimited meeting recording and on-device transcription",
          "AI notes, summaries and action items",
          "Time tracking, projects, invoices and client workspaces",
        ].map((line) => (
          <div key={line} className="flex items-center gap-2">
            <Check className="h-4 w-4 text-[#dff760] shrink-0" />
            <span>{line}</span>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <button
          onClick={activate}
          className="w-full rounded-full bg-[#dff760] py-3 text-sm font-semibold text-[#1b1715] hover:bg-[#c6e22f] transition"
        >
          Continue with {selected}
        </button>

        <div className="text-center space-y-2">
          {!showPromo ? (
            <button
              onClick={() => setShowPromo(true)}
              className="text-xs text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)] underline"
            >
              Have a promo code?
            </button>
          ) : (
            <div className="flex justify-center gap-2">
              <input
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="Enter promo code"
                className="rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-1.5 text-xs"
              />
              <button
                onClick={() => notify("Promo code applied (simulated)", "success")}
                className="rounded-full border border-[var(--app-border-strong)] px-3.5 py-1.5 text-xs font-medium"
              >
                Apply
              </button>
            </div>
          )}
          <div>
            <Link href="/dashboard" className="text-xs text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]">
              Back to Loopsii
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
