import Link from "next/link";
import { Sparkles } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function TrialExtendPage() {
  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-[#e7e7e2] bg-white p-8 text-center space-y-4">
        <div className="flex justify-center"><BrandMark href="/" size="md" /></div>
        <Sparkles className="mx-auto h-9 w-9 text-[#6ea100]" />
        <h1 className="text-xl font-semibold">Trial extended (Prototype)</h1>
        <p className="text-sm text-[#666]">
          In this zero-budget prototype, every workspace stays active indefinitely with no credit card required.
        </p>
        <Link href="/dashboard" className="inline-flex rounded-xl bg-[#c4f041] px-5 py-2 text-sm font-semibold text-black">
          Continue to Dashboard
        </Link>
      </div>
    </div>
  );
}
