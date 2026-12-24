import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <MarketingHeader />
      <main className="mx-auto max-w-3xl px-6 py-20 space-y-6">
        <h1 className="text-4xl font-semibold tracking-[-0.03em]">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs font-mono-code text-[#666]">
          Prototype clone notice · Last updated 2026
        </p>
        <div className="space-y-4 text-sm text-[#444] leading-relaxed">
          <p>
            This repository is a private, non-commercial prototype recreation of
            the Loopsii workflow app. All branding assets pulled from{" "}
            <code>loopsii.com</code> are strictly for local visual prototyping.
          </p>
          <p>
            Simulated billing plans, client portal tokens, and e-signatures are
            provided as functional prototype flows and do not constitute legally
            binding agreements or real financial transactions.
          </p>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
