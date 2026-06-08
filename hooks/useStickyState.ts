"use client";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

/**
 * State that survives a navigation round-trip via `localStorage`, but only for
 * `ttlMs` after the last change. Handy for browse state (filters, search) that
 * should still be there when the user opens a detail page and comes straight
 * back — yet quietly resets once the session has gone cold.
 *
 * SSR-safe: the value starts as `initial` on both server and first client paint,
 * then hydrates from storage in an effect so there is no hydration mismatch.
 * Writing only begins after that hydration so we never clobber a stored value
 * with the default.
 *
 *   const [filters, setFilters] = useStickyState("browse:filters", {}, 10 * 60_000);
 */
export function useStickyState<T>(
  key: string,
  initial: T,
  ttlMs: number,
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(initial);
  const ready = useRef(false);

  // Hydrate once from storage; drop it if the window has expired.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as { value: T; ts: number };
        if (Date.now() - parsed.ts <= ttlMs) setState(parsed.value);
        else localStorage.removeItem(key);
      }
    } catch {
      // Ignore unavailable/corrupt storage — fall back to `initial`.
    }
    ready.current = true;
  }, [key, ttlMs]);

  // Persist on change, refreshing the timestamp so the TTL tracks last activity.
  useEffect(() => {
    if (!ready.current) return;
    try {
      localStorage.setItem(key, JSON.stringify({ value: state, ts: Date.now() }));
    } catch {
      // Ignore quota/availability errors.
    }
  }, [key, state]);

  return [state, setState];
}
