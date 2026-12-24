import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default async function ConfirmTokenPage({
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
        <h1 className="text-xl font-semibold">Action confirmed</h1>
        <p className="text-xs font-mono-code text-[#666]">{token}</p>
        <Link
          href="/dashboard"
          className="inline-flex rounded-xl bg-[#c4f041] px-5 py-2 text-xs font-semibold text-black"
        >
          Back to Workspace
        </Link>
      </div>
    </div>
  );
}
