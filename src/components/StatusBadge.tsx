import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  active: "bg-[#dff760]/20 text-[#b7cf34] border-[#dff760]/40",
  paid: "bg-[#51bd4f]/15 text-[#51bd4f] border-[#51bd4f]/35",
  approved: "bg-[#51bd4f]/15 text-[#51bd4f] border-[#51bd4f]/35",
  done: "bg-[#51bd4f]/15 text-[#6bd069] border-[#51bd4f]/35",
  completed: "bg-[#51bd4f]/15 text-[#6bd069] border-[#51bd4f]/35",
  signed: "bg-[#dff760]/20 text-[#c6e22f] border-[#dff760]/40",
  working: "bg-[#9ec3d5]/20 text-[#bce6fa] border-[#9ec3d5]/40",

  planning: "bg-[#ddf3fd]/15 text-[#9ec3d5] border-[#9ec3d5]/35",
  in_progress: "bg-[#ddf3fd]/15 text-[#9ec3d5] border-[#9ec3d5]/35",
  sent: "bg-[#ddf3fd]/15 text-[#9ec3d5] border-[#9ec3d5]/35",
  shared: "bg-[#ddf3fd]/15 text-[#9ec3d5] border-[#9ec3d5]/35",
  upcoming: "bg-[#ddf3fd]/15 text-[#9ec3d5] border-[#9ec3d5]/35",
  lead: "bg-[#f3bd77]/15 text-[#f3bd77] border-[#f3bd77]/35",
  negotiation: "bg-[#f3bd77]/15 text-[#f3bd77] border-[#f3bd77]/35",
  closure: "bg-[#aac2aa]/20 text-[#aac2aa] border-[#aac2aa]/40",

  review: "bg-[#f3bd77]/15 text-[#f3bd77] border-[#f3bd77]/35",
  pending: "bg-[#f3bd77]/15 text-[#f3bd77] border-[#f3bd77]/35",
  paused: "bg-[var(--app-surface-raised)] text-[var(--app-ink-subtle)] border-[var(--app-border)]",
  todo: "bg-[var(--app-surface-raised)] text-[var(--app-ink-muted)] border-[var(--app-border)]",
  backlog: "bg-[var(--app-surface-secondary)] text-[var(--app-ink-subtle)] border-[var(--app-border)]",
  draft: "bg-[var(--app-surface-raised)] text-[var(--app-ink-muted)] border-[var(--app-border)]",
  planned: "bg-[var(--app-surface-raised)] text-[var(--app-ink-muted)] border-[var(--app-border)]",
  archived: "bg-[var(--app-surface-secondary)] text-[var(--app-ink-subtle)] border-[var(--app-border)]",

  overdue: "bg-[#f03a23]/15 text-[#ff7966] border-[#f03a23]/40",
  changes_requested: "bg-[#f03a23]/15 text-[#ff7966] border-[#f03a23]/40",
  urgent: "bg-[#f03a23]/15 text-[#ff7966] border-[#f03a23]/40",
  high: "bg-[#f3bd77]/15 text-[#f3bd77] border-[#f3bd77]/35",
  medium: "bg-[#9ec3d5]/15 text-[#9ec3d5] border-[#9ec3d5]/35",
  low: "bg-[var(--app-surface-raised)] text-[var(--app-ink-subtle)] border-[var(--app-border)]",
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
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize tracking-[0.01em] whitespace-nowrap",
        STYLES[key] ??
          "bg-[var(--app-surface-raised)] text-[var(--app-ink-muted)] border-[var(--app-border)]",
        className
      )}
    >
      {display}
    </span>
  );
}
