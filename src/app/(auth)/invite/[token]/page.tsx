import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export default async function InvitePage({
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
        <h1 className="text-xl font-semibold">You&apos;re invited to Loopsii</h1>
        <p className="text-sm text-[#66665f]">
          Accept invite token <span className="font-mono-code">{token}</span> to join the shared workspace or client portal.
        </p>
        <Link
          href="/portal"
          className="inline-flex rounded-xl bg-[#c4f041] px-5 py-2.5 text-sm font-semibold text-black"
        >
          Accept &amp; Enter Portal
        </Link>
      </div>
    </div>
  );
}
