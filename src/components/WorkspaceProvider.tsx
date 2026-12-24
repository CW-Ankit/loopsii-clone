"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { LoopsiiState } from "@/lib/types";

interface Toast {
  id: string;
  message: string;
  tone?: "default" | "success" | "error";
}

interface WorkspaceContextValue {
  state: LoopsiiState | null;
  loading: boolean;
  refresh: () => Promise<void>;
  notify: (message: string, tone?: Toast["tone"]) => void;
  askOpen: boolean;
  setAskOpen: (open: boolean) => void;
  outboxOpen: boolean;
  setOutboxOpen: (open: boolean) => void;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  elapsedSeconds: number;
  startTimer: (opts: { projectId: string; taskId?: string | null; description: string }) => Promise<void>;
  stopTimer: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  initialState,
  children,
}: {
  initialState: LoopsiiState;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<LoopsiiState | null>(initialState);
  const [loading, setLoading] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [outboxOpen, setOutboxOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const notify = useCallback((message: string, tone: Toast["tone"] = "default") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (res.ok) {
        const next = (await res.json()) as LoopsiiState;
        setState(next);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const startTimer = useCallback(
    async (opts: { projectId: string; taskId?: string | null; description: string }) => {
      const res = await fetch("/api/timer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", ...opts }),
      });
      if (res.ok) {
        await refresh();
        notify("Timer started", "success");
      }
    },
    [refresh, notify]
  );

  const stopTimer = useCallback(async () => {
    const res = await fetch("/api/timer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "stop" }),
    });
    if (res.ok) {
      await refresh();
      notify("Time entry saved", "success");
    }
  }, [refresh, notify]);

  // Live ticking timer
  useEffect(() => {
    if (!state?.activeTimer?.startedAt) {
      setElapsedSeconds(0);
      return;
    }
    const startMs = new Date(state.activeTimer.startedAt).getTime();
    const tick = () => setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [state?.activeTimer?.startedAt]);

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setAskOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        loading,
        refresh,
        notify,
        askOpen,
        setAskOpen,
        outboxOpen,
        setOutboxOpen,
        cmdOpen,
        setCmdOpen,
        elapsedSeconds,
        startTimer,
        stopTimer,
      }}
    >
      {children}
      {/* Toast stack */}
      <div className="no-print fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-2.5 text-sm font-medium shadow-lg transition-all ${
              t.tone === "success"
                ? "border-black/10 bg-[#c4f041] text-black"
                : t.tone === "error"
                ? "border-red-200 bg-red-50 text-red-900"
                : "border-black/10 bg-black text-white"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return ctx;
}
