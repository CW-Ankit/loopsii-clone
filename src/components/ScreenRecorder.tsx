"use client";

import React, { useEffect, useRef, useState } from "react";
import { Circle, Mic, Monitor, Square, Save } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { useWorkspace } from "./WorkspaceProvider";

export function ScreenRecorder({
  defaultProjectId,
  onSaved,
}: {
  defaultProjectId?: string;
  onSaved?: () => void;
}) {
  const { state, refresh, notify } = useWorkspace();
  const [title, setTitle] = useState("Quick walkthrough");
  const [kind, setKind] = useState<"screen" | "audio">("screen");
  const [projectId, setProjectId] = useState(
    defaultProjectId ?? state?.projects[0]?.id ?? ""
  );
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [persistedMediaUrl, setPersistedMediaUrl] = useState<string>("");
  const [transcript, setTranscript] = useState("");
  const [saving, setSaving] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const speechRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  const startRecording = async () => {
    try {
      setPreviewUrl(null);
      setSeconds(0);
      setTranscript("");
      chunksRef.current = [];

      let stream: MediaStream;
      if (kind === "screen" && navigator.mediaDevices.getDisplayMedia) {
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
      } else {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      streamRef.current = stream;

      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: kind === "screen" ? "video/webm" : "audio/webm",
        });
        setPreviewUrl(URL.createObjectURL(blob));
        if (blob.size <= 3_500_000) {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === "string") {
              setPersistedMediaUrl(reader.result);
            }
          };
          reader.readAsDataURL(blob);
        } else {
          setPersistedMediaUrl("");
          notify("Clip >3.5MB: metadata & transcript will be saved; connect R2 for large media", "error");
        }
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);

      // Optional live Web Speech API transcription
      const SpeechRec =
        (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
      if (typeof SpeechRec === "function") {
        const rec = new (SpeechRec as new () => {
          continuous: boolean;
          interimResults: boolean;
          onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
          start: () => void;
          stop: () => void;
        })();
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev) => {
          const text = Array.from(ev.results)
            .map((r) => r[0].transcript)
            .join(" ");
          setTranscript(text);
        };
        try {
          rec.start();
          speechRef.current = rec;
        } catch {
          // ignore if unavailable
        }
      }
    } catch {
      notify("Browser permission denied or recorder unavailable", "error");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    speechRef.current?.stop();
    setRecording(false);
  };

  const saveRecording = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/recordings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          kind,
          projectId,
          mediaUrl: persistedMediaUrl,
          durationSeconds: seconds,
          transcript:
            transcript ||
            "Recorded directly in browser via Loopsii prototype recorder.",
          summary: `Captured a ${formatDuration(seconds)} ${kind} recording for ${
            state?.projects.find((p) => p.id === projectId)?.name ?? "workspace"
          }.`,
          clientVisible: true,
        }),
      });
      if (res.ok) {
        await refresh();
        notify(
          persistedMediaUrl
            ? "Recording & media saved persistently"
            : "Recording metadata saved to library",
          "success"
        );
        setPreviewUrl(null);
        setPersistedMediaUrl("");
        setSeconds(0);
        setTranscript("");
        onSaved?.();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e7e7e2] bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold">Browser Recorder</h3>
          <p className="text-xs text-[#66665f]">
            Record your screen or voice directly — no bot joins your call.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-1">
          <button
            type="button"
            onClick={() => setKind("screen")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              kind === "screen" ? "bg-black text-white" : "text-[#66665f]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" /> Screen
          </button>
          <button
            type="button"
            onClick={() => setKind("audio")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              kind === "audio" ? "bg-black text-white" : "text-[#66665f]"
            }`}
          >
            <Mic className="h-3.5 w-3.5" /> Audio
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Recording title"
          className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
        />
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] px-3 py-2 text-sm outline-none focus:border-black"
        >
          {state?.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!recording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 rounded-xl bg-[#c4f041] px-4 py-2 text-sm font-semibold text-black hover:bg-[#d2f555] transition"
          >
            <Circle className="h-3.5 w-3.5 fill-[#fa8e66] text-[#fa8e66]" />
            Start {kind === "screen" ? "Screen" : "Audio"} Recording
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white"
          >
            <Square className="h-3.5 w-3.5 fill-white" />
            Stop ({formatDuration(seconds)})
          </button>
        )}

        {previewUrl && (
          <button
            type="button"
            disabled={saving}
            onClick={saveRecording}
            className="inline-flex items-center gap-2 rounded-xl border border-black bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-[#f6f6f4]"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save to Library"}
          </button>
        )}
      </div>

      {previewUrl && (
        <div className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3">
          {kind === "screen" ? (
            <video src={previewUrl} controls className="max-h-72 w-full rounded-lg bg-black" />
          ) : (
            <audio src={previewUrl} controls className="w-full" />
          )}
        </div>
      )}

      {transcript && (
        <div className="rounded-xl border border-[#e7e7e2] bg-[#fafaf8] p-3 text-xs text-[#444]">
          <span className="font-semibold text-black">Live transcript: </span>
          {transcript}
        </div>
      )}
    </div>
  );
}
