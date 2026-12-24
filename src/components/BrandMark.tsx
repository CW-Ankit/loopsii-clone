import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({
  href = "/",
  className,
  showLabel = true,
  size = "md",
}: {
  href?: string;
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}) {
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
        <span className={cn("font-semibold tracking-[-0.03em] text-black", textSize)}>
          Loopsii
        </span>
      )}
    </Link>
  );
}
