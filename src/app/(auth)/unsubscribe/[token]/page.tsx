import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export default async function UnsubscribePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-[#e7e7e2] bg-white p-8 text-center space-y-4">
        <div className="flex justify-center"><BrandMark href="/" size="md" /></div>
        <h1 className="text-xl font-semibold">Notification Preferences Updated</h1>
        <p className="text-xs text-[#666]">
          Unsubscribed token <span className="font-mono-code">{token}</span> (mocked in prototype mode).
        </p>
        <Link href="/settings/notifications" className="inline-flex rounded-xl border border-[#e7e7e2] px-5 py-2 text-sm font-medium text-black">
          Manage Preferences
        </Link>
      </div>
    </div>
  );
}
