"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "signup", name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        router.push("/dashboard");
      } else {
        setErrorMsg(data.error ?? "Unable to create account.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--app-shell-bg)] flex items-center justify-center p-6">
      <div className="w-full max-w-[420px] rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandMark href="/" wordmark size="lg" />
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--app-label-primary)] pt-2">
            Welcome to Loopsii
          </h1>
          <p className="text-sm text-[var(--app-ink-subtle)]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[var(--app-label-primary)] underline">
              Log in
            </Link>
          </p>
        </div>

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
                onClick={async () => {
                  const res = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ mode: "demo" }),
                  });
                  if (res.ok) router.push("/dashboard");
                }}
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

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--app-ink-muted)] mb-1">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2.5 text-sm text-[var(--app-label-primary)] outline-none focus:border-[#dff760]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--app-ink-muted)] mb-1">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-secondary)] px-3 py-2.5 text-sm text-[var(--app-label-primary)] outline-none focus:border-[#dff760]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--app-ink-muted)] mb-1">
              Password
            </label>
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
            Create account
          </button>
        </form>

        {errorMsg && (
          <div className="rounded-xl border border-[#f03a23]/50 bg-[#f03a23]/10 p-3 text-xs font-medium text-[#ff7966]">
            {errorMsg}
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
