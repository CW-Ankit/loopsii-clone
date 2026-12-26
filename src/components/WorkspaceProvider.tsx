"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { LoopsiiState } from "@/lib/types";

export type ThemePreference = "system" | "light" | "dark";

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
  notifOpen: boolean;
  setNotifOpen: (open: boolean) => void;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  quickCreateModal: "client" | "project" | "task" | "document" | null;
  setQuickCreateModal: (kind: "client" | "project" | "task" | "document" | null) => void;
  theme: ThemePreference;
  resolvedTheme: "light" | "dark";
  setTheme: (pref: ThemePreference) => void;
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
  const [notifOpen, setNotifOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [quickCreateModal, setQuickCreateModal] = useState<
    "client" | "project" | "task" | "document" | null
  >(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [theme, setThemeState] = useState<ThemePreference>("dark");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");

  // Hydrate theme preference from localStorage or workspace
  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? (localStorage.getItem("loopsii-theme") as ThemePreference | null)
        : null;
    const pref: ThemePreference =
      stored === "light" || stored === "dark" || stored === "system"
        ? stored
        : initialState.workspace.theme === "light"
        ? "light"
        : "dark";
    setThemeState(pref);
  }, [initialState.workspace.theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const apply = () => {
      const next: "light" | "dark" =
        theme === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : theme;
      setResolvedTheme(next);
      document.documentElement.setAttribute("data-theme", next);
    };
    apply();
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }
  }, [theme]);

  const setTheme = useCallback(async (pref: ThemePreference) => {
    setThemeState(pref);
    try {
      localStorage.setItem("loopsii-theme", pref);
    } catch {
      // ignore storage errors
    }
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspace: { theme: pref } }),
    }).catch(() => {});
  }, []);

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
        const data = await res.json().catch(() => ({}));
        setState((prev) => (prev ? { ...prev, activeTimer: data.activeTimer ?? null } : prev));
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
      setState((prev) => (prev ? { ...prev, activeTimer: null } : prev));
      setElapsedSeconds(0);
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

  // Global Cmd/Ctrl+K and Cmd/Ctrl+J shortcuts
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
      if (e.key === "Escape") {
        setCmdOpen(false);
        setAskOpen(false);
        setNotifOpen(false);
        setOutboxOpen(false);
        setQuickCreateModal(null);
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
        notifOpen,
        setNotifOpen,
        cmdOpen,
        setCmdOpen,
        quickCreateModal,
        setQuickCreateModal,
        theme,
        resolvedTheme,
        setTheme,
        elapsedSeconds,
        startTimer,
        stopTimer,
      }}
    >
      {children}
      {/* Toast stack */}
      <div className="no-print fixed bottom-20 right-5 z-[120] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-full border px-4 py-2 text-xs font-semibold shadow-xl transition-all ${
              t.tone === "success"
                ? "border-[#c6e22f] bg-[#dff760] text-[#1b1715]"
                : t.tone === "error"
                ? "border-[#f03a23]/50 bg-[#f03a23] text-white"
                : "border-[var(--app-border)] bg-[var(--app-surface-raised)] text-[var(--app-label-primary)]"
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
