"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/logout", { method: "POST" }).finally(() => {
      router.replace("/login");
    });
  }, [router]);
  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center text-sm text-[#666]">
      Signing out...
    </div>
  );
}
