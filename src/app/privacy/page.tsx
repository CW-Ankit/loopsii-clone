import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <MarketingHeader />
      <main className="mx-auto max-w-3xl px-6 py-20 space-y-6">
        <h1 className="text-4xl font-semibold tracking-[-0.03em]">
          Privacy Policy
        </h1>
        <p className="text-xs font-mono-code text-[#666]">
          Prototype clone notice · Last updated 2026
        </p>
        <div className="space-y-4 text-sm text-[#444] leading-relaxed">
          <p>
            This is a local/private prototype clone of Loopsii built for exploration
            and workflow prototyping. Data created in demo mode is stored locally in{" "}
            <code>data/loopsii-state.json</code> or in your configured Neon Postgres
            database.
          </p>
          <p>
            No third-party analytics, Stripe billing, or outbound SMTP email
            services are active in this prototype. Magic links and invoice
            notifications remain strictly inside the in-app Outbox drawer.
          </p>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
