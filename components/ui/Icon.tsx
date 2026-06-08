"use client";
import { Icon as Iconify } from "@iconify/react";
import { cn } from "@/lib/utils/cn";

/**
 * Thin wrapper around Iconify. Icon data is fetched on-demand from the public
 * Iconify API and cached client-side — nothing is bundled in the repo.
 * Renders nothing when no (or an empty) name is given.
 *
 *   <Icon name="lucide:star" className="h-5 w-5 text-accent" />
 */
export function Icon({ name, className }: { name?: string | null; className?: string }) {
  if (!name) return null;
  return <Iconify icon={name} className={cn("inline-block", className)} aria-hidden />;
}
