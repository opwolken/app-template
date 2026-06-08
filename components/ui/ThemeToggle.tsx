"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils/cn";

export const THEME_STORAGE_KEY = "theme";

/**
 * Light/dark toggle. The `.dark` class is applied to <html> by the no-flash
 * script in the root layout before paint; this button only reflects and flips
 * that state, persisting the choice in localStorage. Drop it anywhere (nav,
 * header, a fixed FAB) by passing `className`.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useT();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      /* storage unavailable — toggle still works for the session */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? t("theme.toLight") : t("theme.toDark")}
      data-testid="theme-toggle"
      className={cn(
        "inline-grid h-10 w-10 place-items-center rounded-full border border-border bg-surface text-ink transition-colors hover:bg-surface-2",
        className,
      )}
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
