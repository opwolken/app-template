"use client";
import { useEffect } from "react";

/**
 * Registers the PWA service worker (public/sw.js) in production only.
 * Honours the `?nocache=1` escape hatch: it unregisters the SW and drops caches
 * so a bad deploy can be bypassed; any other URL re-registers. Render once in
 * the root layout: `<ServiceWorkerRegistrar />`.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const nocache = new URLSearchParams(window.location.search).get("nocache");
    if (nocache === "1") {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
      if ("caches" in window) caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* registration is best-effort; the app works fine without it */
    });
  }, []);

  return null;
}
