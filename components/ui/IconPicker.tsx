"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Icon } from "@/components/ui/Icon";
import {
  DEFAULT_ICONS,
  ICON_SEARCH_PREFIXES,
  ICON_VARIANT_RE,
} from "@/lib/icons/suggestions";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils/cn";

export type IconPickerProps = {
  value?: string;
  onChange: (name: string | undefined) => void;
  className?: string;
};

const NAME_RE = /^[a-z0-9]+:[a-z0-9-]+$/i;

/** Trigger button + modal with live Iconify search to pick an outline icon. */
export function IconPicker({ value, onChange, className }: IconPickerProps) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounced search against the Iconify API, scoped to outline sets.
  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.iconify.design/search?query=${encodeURIComponent(term)}` +
            `&limit=96&prefixes=${ICON_SEARCH_PREFIXES}`,
          { signal: ctrl.signal },
        );
        const data = await res.json();
        const icons: string[] = (data.icons ?? []).filter(
          (n: string) => !ICON_VARIANT_RE.test(n),
        );
        setResults(icons);
      } catch (e) {
        if (!(e instanceof DOMException && e.name === "AbortError")) setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [q]);

  function choose(name: string | undefined) {
    onChange(name);
    setOpen(false);
    setQ("");
  }

  const term = q.trim();
  const shown = term ? results : DEFAULT_ICONS;
  const exactName = NAME_RE.test(term) ? term : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("icons.choose")}
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded border border-border bg-surface text-ink transition-colors hover:bg-surface-2",
          className,
        )}
      >
        {value ? <Icon name={value} className="h-6 w-6" /> : <span className="text-lg text-ink-muted">+</span>}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title={t("icons.choose")}>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <Input
            autoFocus
            className="pl-9"
            placeholder={t("icons.search")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {exactName && (
          <button
            type="button"
            onClick={() => choose(exactName)}
            className="mt-3 flex w-full items-center gap-2 rounded-lg border border-border p-2 text-left text-sm hover:bg-surface-2"
          >
            <Icon name={exactName} className="h-5 w-5" />
            <span className="text-ink-muted">{t("icons.useExact")}</span>
            <span className="font-medium text-ink">{exactName}</span>
          </button>
        )}

        <div className="mt-3 min-h-[10rem]">
          {loading ? (
            <div className="grid grid-cols-8 gap-1 sm:grid-cols-10">
              {Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className="aspect-square animate-pulse rounded-lg bg-surface-2" />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-muted">{t("icons.noResults")}</p>
          ) : (
            <div className="grid grid-cols-8 gap-1 sm:grid-cols-10">
              {shown.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => choose(name)}
                  title={name}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface-2",
                    value === name && "bg-surface-2 ring-2 ring-accent",
                  )}
                >
                  <Icon name={name} className="h-6 w-6" />
                </button>
              ))}
            </div>
          )}
        </div>

        {!term && (
          <p className="mt-2 text-xs text-ink-muted">{t("icons.searchHint")}</p>
        )}

        {value && (
          <button
            type="button"
            onClick={() => choose(undefined)}
            className="mt-3 text-sm text-ink-muted transition-colors hover:text-danger"
          >
            {t("icons.remove")}
          </button>
        )}
      </Modal>
    </>
  );
}
