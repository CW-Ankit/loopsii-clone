"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, FileSignature, Save, Share2 } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { StatusBadge } from "@/components/StatusBadge";

export default function ProjectDocPage() {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const { state, refresh, notify, setOutboxOpen } = useWorkspace();
  const doc = state?.documents.find((d) => d.id === id);

  const [title, setTitle] = useState(doc?.title ?? "");
  const [content, setContent] = useState(doc?.content ?? "");
  const [clientVisible, setClientVisible] = useState(Boolean(doc?.clientVisible));

  if (!state || !doc) {
    return (
      <div className="space-y-2">
        <Link href={`/projects/${slug}/documents`} className="text-sm underline">
          ← Back to project documents
        </Link>
        <p className="text-sm text-[#666]">Document not found.</p>
      </div>
    );
  }

  const save = async () => {
    await fetch(`/api/documents/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, clientVisible }),
    });
    await refresh();
    notify("Document saved", "success");
  };

  const share = async (kind: "preview" | "sign") => {
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        targetId: doc.id,
        label: doc.title,
        toEmail: state.clients.find((c) => c.id === doc.clientId)?.email ?? "client@example.com",
      }),
    });
    if (res.ok) {
      await refresh();
      notify(`${kind === "sign" ? "Signature" : "Preview"} link sent to Outbox`, "success");
      setOutboxOpen(true);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/projects/${slug}/documents`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666] hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Project Documents
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => share("preview")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e7e2] bg-white px-3 py-1.5 text-xs font-medium"
          >
            <Share2 className="h-3.5 w-3.5" /> Preview Link
          </button>
          <button
            onClick={() => share("sign")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c4f041] px-3 py-1.5 text-xs font-semibold text-black"
          >
            <FileSignature className="h-3.5 w-3.5" /> Request Sign
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e7e7e2] bg-white p-6 space-y-4">
        <div className="flex items-center gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 text-2xl font-semibold tracking-[-0.03em] outline-none bg-transparent"
          />
          <StatusBadge value={doc.status} />
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-[#555]">
          <input
            type="checkbox"
            checked={clientVisible}
            onChange={(e) => setClientVisible(e.target.checked)}
          />
          Visible inside Client Portal
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={18}
          className="w-full rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-4 font-mono-code text-xs leading-relaxed outline-none focus:border-black"
        />
        <div className="flex justify-end">
          <button
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-xl bg-black px-5 py-2 text-xs font-semibold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Document
          </button>
        </div>
      </div>
    </div>
  );
}
