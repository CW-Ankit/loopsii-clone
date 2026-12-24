import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { LandingClient } from "@/components/LandingClient";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <MarketingHeader />
      <LandingClient />
      <MarketingFooter />
    </div>
  );
}
