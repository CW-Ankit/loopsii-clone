"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

interface ConfirmationData {
  token: string;
  toolName: string;
  summary: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export default function ConfirmTokenPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";
  const [data, setData] = useState<ConfirmationData | null>(null);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/confirm/${token}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j) setData(j);
        else setMissing(true);
      })
      .catch(() => setMissing(true));
  }, [token]);

  const decide = async (decision: "approve" | "reject") => {
    setBusy(true);
    try {
      const res = await fetch(`/api/confirm/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (res.ok) {
        const j = await res.json();
        setData(j.item);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6f4] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-[#e7e7e2] bg-white p-8 text-center space-y-5">
        <div className="flex justify-center">
          <BrandMark href="/" size="md" />
        </div>

        {missing ? (
          <>
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#6ea100]" />
            <h1 className="text-xl font-semibold">Action confirmed</h1>
            <p className="text-xs font-mono-code text-[#666]">{token}</p>
          </>
        ) : !data ? (
          <p className="text-sm text-[#666]">Loading confirmation request...</p>
        ) : data.status === "pending" ? (
          <>
            <ShieldAlert className="mx-auto h-10 w-10 text-[#fa8e66]" />
            <h1 className="text-xl font-semibold">Approve AI Agent Action?</h1>
            <p className="text-sm text-[#444]">{data.summary}</p>
            <div className="text-[11px] font-mono-code text-[#777]">
              tool: {data.toolName} · {token}
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                disabled={busy}
                onClick={() => decide("reject")}
                className="rounded-xl border border-[#e7e7e2] bg-white px-4 py-2 text-xs font-semibold text-black hover:border-black"
              >
                Reject
              </button>
              <button
                disabled={busy}
                onClick={() => decide("approve")}
                className="rounded-xl bg-[#c4f041] px-5 py-2 text-xs font-semibold text-black hover:bg-[#d2f555]"
              >
                Approve &amp; Execute
              </button>
            </div>
          </>
        ) : data.status === "approved" ? (
          <>
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#6ea100]" />
            <h1 className="text-xl font-semibold">Action approved</h1>
            <p className="text-sm text-[#555]">{data.summary}</p>
          </>
        ) : (
          <>
            <XCircle className="mx-auto h-10 w-10 text-[#b42318]" />
            <h1 className="text-xl font-semibold">Action rejected</h1>
            <p className="text-sm text-[#555]">{data.summary}</p>
          </>
        )}

        <div>
          <Link
            href="/dashboard"
            className="inline-flex rounded-xl border border-[#e7e7e2] px-4 py-2 text-xs font-semibold text-black hover:border-black"
          >
            Back to Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
