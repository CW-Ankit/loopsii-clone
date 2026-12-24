import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <BrandMark href="/" size="md" />
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#444]">
          <Link href="/#why" className="hover:text-black transition">
            Why Loopsii
          </Link>
          <Link href="/#features" className="hover:text-black transition">
            Features
          </Link>
          <Link href="/#pricing" className="hover:text-black transition">
            Pricing
          </Link>
          <Link href="/connect" className="hover:text-black transition">
            Connect AI
          </Link>
        </nav>
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="rounded-xl px-3.5 py-2 text-sm font-medium text-[#333] hover:text-black"
          >
            Log in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-xl bg-[#c4f041] px-4 py-2 text-sm font-semibold text-black hover:bg-[#d2f555] transition"
          >
            Sign up for free
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-[#e7e7e2] bg-[#fafaf8]">
      <div className="mx-auto max-w-6xl px-6 py-14 space-y-10">
        <div className="rounded-3xl bg-black p-8 md:p-12 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="font-hand text-2xl text-[#c4f041]">
              Start your loop here
            </div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em]">
              One account, all your clients, one simple workflow.
            </h2>
          </div>
          <Link
            href="/sign-up"
            className="shrink-0 rounded-2xl bg-[#c4f041] px-6 py-3 text-sm font-semibold text-black hover:bg-[#d2f555] transition"
          >
            Sign up for free
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#66665f]">
          <div className="flex items-center gap-4">
            <BrandMark href="/" size="sm" />
            <span>© Loopsii 2026</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/connect" className="hover:text-black">
              MCP Connector
            </Link>
            <Link href="/dashboard" className="hover:text-black">
              Demo Workspace
            </Link>
            <Link href="/privacy" className="hover:text-black">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-black">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
