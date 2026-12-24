"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "signup", name, email, password }),
      });
      if (res.ok) router.push("/dashboard");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center p-6">
      <div className="w-full max-w-[420px] rounded-3xl border border-[#e7e7e2] bg-white p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandMark href="/" size="lg" />
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-black pt-2">
            Start your 14-day free trial
          </h1>
          <p className="text-sm text-[#66665f]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-black underline">
              Log in
            </Link>
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#444] mb-1">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2.5 text-sm outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#444] mb-1">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@studio.com"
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
              placeholder="Create a password"
              className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2.5 text-sm outline-none focus:border-black"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c4f041] px-4 py-2.5 text-sm font-semibold text-black hover:bg-[#d2f555]"
          >
            Create workspace <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-[11px] text-[#777]">
          No card needed. Prototype runs completely free on your machine / Vercel Hobby.
        </p>
      </div>
    </div>
  );
}
