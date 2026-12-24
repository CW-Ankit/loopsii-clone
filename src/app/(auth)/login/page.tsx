"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [magicUrl, setMagicUrl] = useState<string | null>(null);

  const login = async (mode: "login" | "demo") => {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, email, password }),
      });
      if (res.ok) router.push("/dashboard");
    } finally {
      setBusy(false);
    }
  };

  const sendMagic = async () => {
    if (!email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, kind: "enter" }),
      });
      const data = await res.json();
      if (data.actionUrl) setMagicUrl(data.actionUrl);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6f4] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-[420px] rounded-3xl border border-[#e7e7e2] bg-white p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandMark href="/" size="lg" />
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-black pt-2">
            Welcome to Loopsii
          </h1>
          <p className="text-sm text-[#66665f]">
            Don&apos;t have an account?{" "}
            <Link href="/sign-up" className="font-semibold text-black underline">
              Sign up
            </Link>
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => login("demo")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c4f041] px-4 py-2.5 text-sm font-semibold text-black hover:bg-[#d2f555] transition"
          >
            <Sparkles className="h-4 w-4" />
            Enter Demo Workspace (Instant)
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => login("demo")}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e7e7e2] bg-white px-4 py-2.5 text-sm font-medium text-black hover:bg-[#fafaf8]"
          >
            Continue with Google (Mock)
          </button>
        </div>

        <div className="relative flex items-center py-1">
          <div className="flex-1 border-t border-[#e7e7e2]" />
          <span className="px-3 text-xs text-[#888]">or</span>
          <div className="flex-1 border-t border-[#e7e7e2]" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            login("login");
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-[#444] mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2.5 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444] mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2.5 text-sm outline-none focus:border-black"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-black/85"
          >
            Log in <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={busy || !email}
            onClick={sendMagic}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-4 py-2 text-xs font-medium text-[#444] hover:border-black disabled:opacity-50"
          >
            <Mail className="h-3.5 w-3.5" /> Generate Magic Link (In-App Outbox)
          </button>
        </form>

        {magicUrl && (
          <div className="rounded-xl border border-[#a8d22b] bg-[#c4f041]/25 p-3 text-xs space-y-1">
            <div className="font-semibold">Magic link generated (mock email):</div>
            <Link href={magicUrl} className="underline font-mono-code break-all">
              {magicUrl}
            </Link>
          </div>
        )}

        <p className="text-center text-[11px] text-[#777]">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="underline">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
