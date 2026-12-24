import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import type { LoopsiiState, MeetingActionItem } from "./types";
import { formatCurrency, formatHours, makeToken } from "./utils";

function buildWorkspaceSnapshot(state: LoopsiiState): string {
  const paid = state.invoices
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.totalCents, 0);
  const open = state.invoices
    .filter((i) => i.status === "sent")
    .reduce((s, i) => s + i.totalCents, 0);
  const overdue = state.invoices
    .filter((i) => i.status === "overdue")
    .reduce((s, i) => s + i.totalCents, 0);
  const totalMins = Math.round(
    state.timeEntries.reduce((s, t) => s + t.durationSeconds, 0) / 60
  );

  return [
    `Workspace: ${state.workspace.name}`,
    `Clients (${state.clients.length}): ${state.clients.map((c) => `${c.name} (${c.company}, ${c.status})`).join("; ")}`,
    `Projects (${state.projects.length}): ${state.projects.map((p) => `${p.name} [${p.status}, due ${p.dueDate}]`).join("; ")}`,
    `Open tasks (${state.tasks.filter((t) => t.status !== "done").length}): ${state.tasks.filter((t) => t.status !== "done").map((t) => `${t.title} [${t.status}${t.isChangeRequest ? ", CHANGE REQUEST" : ""}]`).join("; ")}`,
    `Invoices: Paid ${formatCurrency(paid)}, Awaiting ${formatCurrency(open)}, Overdue ${formatCurrency(overdue)}. Details: ${state.invoices.map((i) => `${i.number} ${formatCurrency(i.totalCents)} ${i.status}`).join("; ")}`,
    `Logged time: ${formatHours(totalMins)}`,
    `Recent meetings: ${state.meetings.map((m) => `${m.title} (${m.status}): ${m.summary || m.brief}`).join(" | ")}`,
  ].join("\n");
}

function smartFallbackAnswer(question: string, state: LoopsiiState): string {
  const q = question.toLowerCase();

  if (q.includes("invoice") || q.includes("money") || q.includes("paid") || q.includes("overdue") || q.includes("owe")) {
    const overdue = state.invoices.filter((i) => i.status === "overdue");
    const sent = state.invoices.filter((i) => i.status === "sent");
    const paid = state.invoices.filter((i) => i.status === "paid");
    const sum = (list: typeof paid) => list.reduce((a, b) => a + b.totalCents, 0);
    const lines = [
      `Here's where your money stands in **${state.workspace.name}**:`,
      `- **Paid:** ${formatCurrency(sum(paid))} (${paid.length} invoice${paid.length === 1 ? "" : "s"})`,
      `- **Awaiting payment:** ${formatCurrency(sum(sent))} (${sent.map((i) => i.number).join(", ") || "none"})`,
      `- **Overdue:** ${formatCurrency(sum(overdue))} (${overdue.map((i) => `${i.number} due ${i.dueDate}`).join(", ") || "none"})`,
    ];
    if (overdue.length > 0) {
      lines.push(`\nTip: Follow up on **${overdue[0].number}** first — it's past due.`);
    }
    return lines.join("\n");
  }

  if (q.includes("meeting") || q.includes("call") || q.includes("tuesday") || q.includes("agreed") || q.includes("transcript")) {
    const m = state.meetings.find((x) => x.summary) ?? state.meetings[0];
    if (!m) return "You don't have any recorded meetings yet.";
    return [
      `**${m.title}** (${m.status})`,
      m.summary || m.brief,
      m.actionItems.length
        ? `\nAction items:\n${m.actionItems.map((a) => `- [${a.done ? "x" : " "}] ${a.text}`).join("\n")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (q.includes("change request") || q.includes("scope")) {
    const crs = state.tasks.filter((t) => t.isChangeRequest);
    if (!crs.length) return "No out-of-scope change requests are currently logged.";
    return [
      `You have **${crs.length} change request${crs.length === 1 ? "" : "s"}** flagged:`,
      ...crs.map((t) => `- **${t.title}** (${t.status}) — ${t.description}`),
    ].join("\n");
  }

  if (q.includes("hour") || q.includes("time") || q.includes("track")) {
    const totalSecs = state.timeEntries.reduce((s, t) => s + t.durationSeconds, 0);
    const unbilled = state.timeEntries
      .filter((t) => t.billable && !t.invoicedId)
      .reduce((s, t) => s + (t.durationSeconds / 3600) * t.hourlyRateCents, 0);
    return `You've logged **${formatHours(Math.round(totalSecs / 60))}** total across ${state.timeEntries.length} entries, with roughly **${formatCurrency(Math.round(unbilled))}** in unbilled billable time ready to add to your next invoice.`;
  }

  if (q.includes("task") || q.includes("next") || q.includes("today") || q.includes("priority") || q.includes("focus")) {
    const open = state.tasks.filter((t) => t.status !== "done").slice(0, 5);
    return [
      `Top open tasks across your active projects:`,
      ...open.map((t) => `- **${t.title}** (${t.priority} · ${t.status.replace("_", " ")}${t.dueDate ? ` · due ${t.dueDate}` : ""})`),
    ].join("\n");
  }

  return [
    `I checked your **${state.workspace.name}** workspace:`,
    `- **${state.projects.length} projects**, **${state.clients.length} clients**, **${state.tasks.filter((t) => t.status !== "done").length} open tasks**`,
    `- **Next meeting:** ${state.meetings.find((m) => m.status === "upcoming")?.title ?? "None scheduled"}`,
    `- Try asking about *overdue invoices*, *what we agreed on the last call*, *change requests*, or *unbilled hours*.`,
  ].join("\n");
}

export async function askLoopsii(
  question: string,
  state: LoopsiiState
): Promise<{ answer: string; mode: "gemini" | "fallback" }> {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    try {
      const snapshot = buildWorkspaceSnapshot(state);
      const { text } = await generateText({
        model: google("gemini-2.0-flash"),
        system: `You are Ask Loopsii, the AI assistant embedded inside a freelancer's workspace. Be concise, practical, and reference exact numbers/names from the workspace context below.\nCustom instructions: ${state.workspace.aiInstructions}\n\n${snapshot}`,
        prompt: question,
      });
      return { answer: text, mode: "gemini" };
    } catch {
      // Fall through cleanly to local fallback
    }
  }
  return { answer: smartFallbackAnswer(question, state), mode: "fallback" };
}

export async function summarizeTranscript(
  title: string,
  transcript: string,
  state: LoopsiiState
): Promise<{ summary: string; actionItems: MeetingActionItem[]; mode: "gemini" | "fallback" }> {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY && transcript.trim().length > 20) {
    try {
      const { text } = await generateText({
        model: google("gemini-2.0-flash"),
        system: `Summarize this client meeting transcript as JSON with keys "summary" (2-3 crisp sentences) and "actionItems" (array of 3-5 short strings). Return ONLY raw JSON.\n${state.workspace.aiInstructions}`,
        prompt: `Meeting: ${title}\n\nTranscript:\n${transcript}`,
      });
      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned) as { summary?: string; actionItems?: string[] };
      if (parsed.summary) {
        return {
          summary: parsed.summary,
          actionItems: (parsed.actionItems ?? []).map((t) => ({
            id: makeToken("ai"),
            text: String(t),
            done: false,
          })),
          mode: "gemini",
        };
      }
    } catch {
      // Fall back deterministically
    }
  }

  const lines = transcript
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const summary =
    lines.length > 0
      ? `Discussed ${title} across ${lines.length} transcript turns. Key takeaway: ${lines[0].slice(0, 140)}${lines.length > 1 ? ` — followed up with: ${lines[lines.length - 1].slice(0, 120)}` : ""}`
      : `Captured notes for ${title}. Add transcript text or record a call clip to extract richer action items.`;

  const extracted = lines
    .filter((l) => /will |need to|send |share |update |review |follow up|add |fix /i.test(l))
    .slice(0, 3)
    .map((l) => ({
      id: makeToken("ai"),
      text: l.replace(/^[A-Za-z ]+:\s*/, "").slice(0, 110),
      done: false,
    }));

  const actionItems =
    extracted.length > 0
      ? extracted
      : [
          { id: makeToken("ai"), text: `Send recap notes for ${title}`, done: false },
          { id: makeToken("ai"), text: "Confirm next milestone date with client", done: false },
        ];

  return { summary, actionItems, mode: "fallback" };
}
