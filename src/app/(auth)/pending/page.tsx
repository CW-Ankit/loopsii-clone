import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export default function PendingPage() {
  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-[#e7e7e2] bg-white p-8 text-center space-y-4">
        <div className="flex justify-center"><BrandMark href="/" size="md" /></div>
        <h1 className="text-xl font-semibold">Check your In-App Outbox</h1>
        <p className="text-sm text-[#666]">
          Your sign-in link is ready. Open the workspace to view mocked outbound links directly.
        </p>
        <Link href="/dashboard" className="inline-flex rounded-xl bg-[#c4f041] px-5 py-2 text-sm font-semibold text-black">
          Open Workspace
        </Link>
      </div>
    </div>
  );
}
