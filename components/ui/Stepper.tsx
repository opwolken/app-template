"use client";
import { Minus, Plus, type LucideIcon } from "lucide-react";

/**
 * Compact numeric stepper. Clamps to [min, max] internally so callers can wire
 * it straight to a number state. Pass an optional leading `icon`.
 */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  icon: Icon = null,
  decLabel = "Minder",
  incLabel = "Meer",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  icon?: LucideIcon | null;
  decLabel?: string;
  incLabel?: string;
}) {
  return (
    <div
      data-testid="stepper"
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1 text-ink"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={decLabel}
        className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="flex items-center gap-1.5 px-2 text-sm font-medium tabular-nums">
        {Icon && <Icon className="h-4 w-4" />}
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={incLabel}
        className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
