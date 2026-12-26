"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const login = async (mode: "login" | "demo") => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        router.push("/dashboard");
      } else {
        setErrorMsg(data.error ?? "Unable to sign in.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    if (!email.trim()) {
      setNotice("Enter your email above first, then click Forgot password?");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, kind: "enter" }),
      });
      const data = await res.json();
      if (data.actionUrl) {
        setNotice(`Reset / magic link queued in Outbox: ${data.actionUrl}`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--app-shell-bg)] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-[420px] rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandMark href="/" wordmark size="lg" />
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--app-label-primary)] pt-2">
            Welcome to Loopsii
          </h1>
          <p className="text-sm text-[var(--app-ink-subtle)]">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="font-semibold text-[var(--app-label-primary)] underline">
              Sign up
            </Link>
          </p>
        </div>

        {/* Social / OAuth buttons matching live app.loopsii.com/login */}
        <div className="space-y-2">
          <div className="text-center text-[11px] font-medium text-[var(--app-ink-subtle)]">
            Continue with
          </div>
          <div className="grid grid-cols-3 gap-2">
            {["Google", "Apple", "GitHub"].map((provider) => (
              <button
                key={provider}
                type="button"
                disabled={busy}
                onClick={() => login("demo")}
                className="flex h-10 items-center justify-center rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] text-xs font-medium text-[var(--app-label-primary)] hover:border-[var(--app-border-strong)] transition"
              >
                {provider}
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex items-center py-0.5">
          <div className="flex-1 border-t border-[var(--app-border)]" />
          <span className="px-3 text-xs text-[var(--app-ink-subtle)]">or</span>
          <div className="flex-1 border-t border-[var(--app-border)]" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            login("login");
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-[var(--app-ink-muted)] mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2.5 text-sm text-[var(--app-label-primary)] placeholder:text-[var(--app-ink-subtle)] outline-none focus:border-[#dff760]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-[var(--app-ink-muted)]">
                Password
              </label>
              <button
                type="button"
                onClick={handleForgot}
                className="text-[11px] text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)] underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 pr-10 py-2.5 text-sm text-[var(--app-label-primary)] outline-none focus:border-[#dff760]"
              />
              <button
                type="button"
                aria-label="Show password"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-3 text-[var(--app-ink-subtle)] hover:text-[var(--app-label-primary)]"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#dff760] py-2.5 text-sm font-semibold text-[#1b1715] hover:bg-[#c6e22f] transition"
          >
            Log in
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => login("demo")}
            className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-secondary)] py-2 text-xs font-medium text-[var(--app-ink-muted)] hover:text-[var(--app-label-primary)]"
          >
            <Sparkles className="h-3.5 w-3.5" /> Enter Demo Workspace (Instant)
          </button>
        </form>

        {errorMsg && (
          <div className="rounded-xl border border-[#f03a23]/50 bg-[#f03a23]/10 p-3 text-xs font-medium text-[#ff7966]">
            {errorMsg}
          </div>
        )}

        {notice && (
          <div className="rounded-xl border border-[#dff760]/40 bg-[#dff760]/10 p-3 text-xs text-[var(--app-label-primary)] break-all">
            {notice}
          </div>
        )}

        <p className="text-center text-[11px] text-[var(--app-ink-subtle)]">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="underline">Terms &amp; Conditions</Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
