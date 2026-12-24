import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  // General / Project / Client statuses
  active: "bg-[#c4f041]/35 text-[#2d3b00] border-[#a8d22b]/50",
  paid: "bg-[#c4f041]/40 text-[#263300] border-[#9cc423]/50",
  approved: "bg-[#c4f041]/40 text-[#263300] border-[#9cc423]/50",
  done: "bg-[#aac2aa]/35 text-[#1f3b22] border-[#8aa78a]/50",
  completed: "bg-[#aac2aa]/35 text-[#1f3b22] border-[#8aa78a]/50",
  signed: "bg-[#c4f041]/40 text-[#263300] border-[#9cc423]/50",

  planning: "bg-[#bce6fa]/45 text-[#14435d] border-[#8ac8e6]/60",
  in_progress: "bg-[#bce6fa]/50 text-[#0f3f58] border-[#8ac8e6]/60",
  sent: "bg-[#bce6fa]/50 text-[#0f3f58] border-[#8ac8e6]/60",
  shared: "bg-[#bce6fa]/45 text-[#0f3f58] border-[#8ac8e6]/60",
  upcoming: "bg-[#bce6fa]/45 text-[#0f3f58] border-[#8ac8e6]/60",
  lead: "bg-[#f3bd77]/40 text-[#5c3706] border-[#dfb06d]/60",

  review: "bg-[#f3bd77]/45 text-[#5c3706] border-[#e0a65c]/60",
  pending: "bg-[#f3bd77]/40 text-[#5c3706] border-[#e0a65c]/60",
  paused: "bg-[#f0f0f0] text-[#4c4c47] border-[#d8d8d0]",
  todo: "bg-[#f0f0f0] text-[#3a3a35] border-[#d8d8d0]",
  backlog: "bg-[#f5f5f2] text-[#6d6d66] border-[#e2e2db]",
  draft: "bg-[#f0f0f0] text-[#4f4f4a] border-[#d8d8d0]",
  planned: "bg-[#f0f0f0] text-[#4f4f4a] border-[#d8d8d0]",
  archived: "bg-[#f0f0f0] text-[#7a7a73] border-[#dcdcd4]",

  overdue: "bg-[#fa8e66]/30 text-[#6e1f06] border-[#fa8e66]/60",
  changes_requested: "bg-[#fa8e66]/30 text-[#6e1f06] border-[#fa8e66]/60",
  urgent: "bg-[#fa8e66]/35 text-[#6e1f06] border-[#fa8e66]/60",
  high: "bg-[#f3bd77]/45 text-[#5c3706] border-[#e0a65c]/60",
  medium: "bg-[#bce6fa]/40 text-[#14435d] border-[#8ac8e6]/50",
  low: "bg-[#f0f0f0] text-[#55554e] border-[#dcdcd4]",
};

export function StatusBadge({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const key = value.toLowerCase();
  const display = label ?? value.replace(/_/g, " ");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize tracking-[0.01em] whitespace-nowrap",
        STYLES[key] ?? "bg-[#f0f0f0] text-[#333] border-[#dcdcd4]",
        className
      )}
    >
      {display}
    </span>
  );
}
