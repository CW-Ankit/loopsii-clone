import Link from "next/link";
import { cn } from "@/lib/utils";

/** Interlocking Loopsii infinity/loop glyph matching the live app */
export function LoopGlyph({
  className = "h-4 w-7",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="11.5"
        cy="10"
        r="7.2"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <circle
        cx="24.5"
        cy="10"
        r="7.2"
        stroke="currentColor"
        strokeWidth="2.4"
      />
    </svg>
  );
}

export function BrandMark({
  href = "/",
  className,
  showLabel = true,
  size = "md",
  wordmark = false,
}: {
  href?: string;
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  wordmark?: boolean;
}) {
  if (wordmark) {
    return (
      <Link
        href={href}
        aria-label="Loopsii — home"
        className={cn(
          "inline-flex items-center select-none font-bold tracking-[0.04em] text-[var(--app-label-primary)]",
          size === "sm" ? "text-[16px]" : size === "lg" ? "text-[24px]" : "text-[19px]",
          className
        )}
      >
        <span>L</span>
        <LoopGlyph
          className={cn(
            "mx-[1px] -translate-y-[0.5px]",
            size === "sm" ? "h-[15px] w-[24px]" : size === "lg" ? "h-[22px] w-[36px]" : "h-[17px] w-[28px]"
          )}
        />
        <span>PSII</span>
      </Link>
    );
  }

  const iconSize = size === "sm" ? 22 : size === "lg" ? 30 : 26;
  const textSize = size === "sm" ? "text-[16px]" : size === "lg" ? "text-[22px]" : "text-[18px]";
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 select-none group", className)}
    >
      <img
        src="/dashboard/logo-mark.svg"
        alt="Loopsii"
        width={iconSize}
        height={iconSize}
        className="rounded-lg transition-transform duration-300 group-hover:rotate-[-8deg]"
      />
      {showLabel && (
        <span
          className={cn(
            "font-semibold tracking-[-0.03em] text-[var(--app-label-primary)]",
            textSize
          )}
        >
          Loopsii
        </span>
      )}
    </Link>
  );
}
