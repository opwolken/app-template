"use client";
import { useAuth } from "@/hooks/useAuth";
import { roleLabel } from "@/lib/auth/roles";
import { LogOut } from "lucide-react";

export function UserMenu() {
  const { user, role, signOut } = useAuth();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <div className="text-sm text-ink">{user.displayName ?? user.email}</div>
        <div className="text-xs text-ink-muted">{roleLabel(role)}</div>
      </div>
      <button
        onClick={signOut}
        className="rounded p-2 text-ink-muted hover:bg-surface-2 hover:text-ink"
        aria-label="Uitloggen"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}
