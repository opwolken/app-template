"use client";
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react";
import { Fragment, type ReactNode } from "react";
import { X } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils/cn";

export type DrawerProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
};

/**
 * Right-docked sheet. Slides in from the right edge with the iOS drawer curve;
 * full-height with a scrollable body and an optional sticky footer. Headless UI
 * handles focus-trap, ESC and scroll-lock. Never full-bleed on mobile — a strip
 * of backdrop stays on the left so it reads as a panel over the page.
 */
export function Drawer({ open, onClose, title, children, footer }: DrawerProps) {
  const t = useT();
  return (
    <Transition show={open} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        {/* Backdrop */}
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"  enterFrom="opacity-0" enterTo="opacity-100"
          leave="ease-out duration-150"  leaveFrom="opacity-100" leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm" aria-hidden="true" />
        </TransitionChild>

        <div className="fixed inset-0 flex justify-end">
          {/* Slide + fade. Enter is a touch slower than exit so dismissal feels
              snappy; the opacity keeps a gentle entrance under reduced-motion,
              where the slide itself is suppressed. */}
          <TransitionChild
            as={Fragment}
            enter="transition-[transform,opacity] ease-[cubic-bezier(0.32,0.72,0,1)] duration-300"
            enterFrom="translate-x-full opacity-0" enterTo="translate-x-0 opacity-100"
            leave="transition-[transform,opacity] ease-[cubic-bezier(0.32,0.72,0,1)] duration-200"
            leaveFrom="translate-x-0 opacity-100" leaveTo="translate-x-full opacity-0"
          >
            <DialogPanel
              className="flex h-full w-full max-w-[calc(100%-2.5rem)] flex-col border-l border-border bg-surface shadow-2xl sm:max-w-md"
              style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
              {title && (
                <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3">
                  <DialogTitle className="text-base font-semibold text-ink">{title}</DialogTitle>
                  <button
                    type="button"
                    onClick={onClose}
                    className="grid h-8 w-8 place-items-center rounded-full border border-border bg-surface text-ink transition-transform duration-150 ease-out active:scale-95"
                    aria-label={t("app.close")}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className={cn("flex-1 overflow-y-auto px-5 py-4")}>{children}</div>

              {footer && (
                <div className="shrink-0 border-t border-border bg-surface-2 px-5 py-3">{footer}</div>
              )}
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
