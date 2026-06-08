import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ChipTone = "surface" | "accent" | "muted";

const tones: Record<ChipTone, string> = {
  surface: "bg-surface text-ink border border-border",
  accent:  "bg-accent text-accent-fg border border-transparent",
  muted:   "bg-surface-2 text-ink-muted border border-border",
};

/** Small pill for tags / meta labels. Neutral by default; `accent` to highlight. */
export function Chip({
  tone = "surface",
  className,
  children,
}: {
  tone?: ChipTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      data-testid="chip"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
