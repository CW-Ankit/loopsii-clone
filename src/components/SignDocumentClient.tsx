"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { DocumentItem } from "@/lib/types";
import { BrandMark } from "./BrandMark";
import { SignaturePad } from "./SignaturePad";
import { StatusBadge } from "./StatusBadge";
import { formatCurrency } from "@/lib/utils";

export function SignDocumentClient({
  initialDoc,
  shareToken,
}: {
  initialDoc: DocumentItem;
  shareToken?: string;
}) {
  const [doc, setDoc] = useState(initialDoc);
  const [name, setName] = useState("");
  const [sig, setSig] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const sign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signedBy: name, signatureDataUrl: sig, shareToken }),
      });
      if (res.ok) {
        setDoc(await res.json());
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6f4] p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <BrandMark href="/" size="md" />
        <div className="rounded-3xl border border-[#e7e7e2] bg-white p-8 md:p-10 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-hand text-xl text-[#666]">Review &amp; Sign</p>
              <h1 className="text-2xl font-semibold tracking-[-0.03em]">
                {doc.title}
              </h1>
            </div>
            <StatusBadge value={doc.status} />
          </div>

          {doc.amountCents > 0 && (
            <div className="rounded-xl bg-[#fafaf8] border border-[#e7e7e2] px-4 py-2.5 text-sm font-mono-code font-semibold">
              Agreed Investment: {formatCurrency(doc.amountCents)}
            </div>
          )}

          <div className="whitespace-pre-line text-sm leading-relaxed text-[#333] border-y border-[#f0f0eb] py-6">
            {doc.content}
          </div>

          {doc.status === "signed" && doc.signedBy ? (
            <div className="rounded-2xl border border-[#9cc423] bg-[#c4f041]/25 p-5 flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-[#3f5900]" />
              <div>
                <div className="text-sm font-semibold">
                  Signed by {doc.signedBy}
                </div>
                <div className="text-xs text-[#3f5900]">
                  {doc.signedAt ? new Date(doc.signedAt).toLocaleString() : ""}
                </div>
              </div>
              {doc.signatureDataUrl && (
                <img
                  src={doc.signatureDataUrl}
                  alt="Signature"
                  className="ml-auto h-12 bg-white rounded-lg border border-[#e7e7e2] px-2"
                />
              )}
            </div>
          ) : (
            <form onSubmit={sign} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#444]">
                  Full Legal Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maya Lin"
                  className="mt-1 w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2.5 text-sm outline-none focus:border-black"
                />
              </div>
              <SignaturePad onChange={setSig} />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-[#c4f041] py-3 text-sm font-semibold text-black hover:bg-[#d2f555]"
              >
                {busy ? "Recording signature..." : "Accept & Sign Document"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
