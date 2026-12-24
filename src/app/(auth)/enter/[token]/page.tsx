import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default async function EnterTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-[#e7e7e2] bg-white p-8 text-center space-y-4">
        <div className="flex justify-center">
          <BrandMark href="/" size="md" />
        </div>
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#6ea100]" />
        <h1 className="text-xl font-semibold">Magic link verified</h1>
        <p className="text-xs font-mono-code text-[#66665f] break-all">
          token: {token}
        </p>
        <div className="flex justify-center gap-2 pt-2">
          <Link
            href="/dashboard"
            className="rounded-xl bg-[#c4f041] px-4 py-2 text-sm font-semibold text-black"
          >
            Open Workspace
          </Link>
          <Link
            href="/portal"
            className="rounded-xl border border-[#e7e7e2] px-4 py-2 text-sm font-medium text-black"
          >
            Client Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
