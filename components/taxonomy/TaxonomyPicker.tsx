"use client";
import { useTaxonomy } from "@/hooks/useTaxonomy";
import type { TaxonomyType } from "@/lib/entities/taxonomy";
import { cn } from "@/lib/utils/cn";

export type TaxonomyPickerProps = {
  type: TaxonomyType;
  value?: string;
  onChange: (id: string | undefined) => void;
  label?: string;
  placeholder?: string;
};

export function TaxonomyPicker({ type, value, onChange, label, placeholder = "—" }: TaxonomyPickerProps) {
  const { data, loading } = useTaxonomy(type);
  return (
    <div className="space-y-1">
      {label && <label className="block text-sm font-medium text-ink">{label}</label>}
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || undefined)}
        disabled={loading}
        className="w-full rounded border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <option value="">{placeholder}</option>
        {data.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>
    </div>
  );
}

export type TaxonomyMultiPickerProps = {
  type: TaxonomyType;
  value: string[];
  onChange: (ids: string[]) => void;
  label?: string;
};

export function TaxonomyMultiPicker({ type, value, onChange, label }: TaxonomyMultiPickerProps) {
  const { data } = useTaxonomy(type);
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  return (
    <div className="space-y-1">
      {label && <label className="block text-sm font-medium text-ink">{label}</label>}
      <div className="flex flex-wrap gap-2">
        {data.map((t) => {
          const selected = value.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => toggle(t.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                selected
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface text-ink-muted hover:bg-surface-2",
              )}
              style={selected && t.color ? { backgroundColor: t.color, borderColor: t.color } : undefined}
            >
              {t.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
