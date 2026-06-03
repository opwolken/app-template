"use client";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { NoAccess } from "./NoAccess";
import { AppSkeleton } from "@/components/layout/AppSkeleton";
import type { Role } from "@/lib/auth/roles";

export type AuthGuardProps = {
  children: ReactNode;
  requireRole?: Exclude<Role, null>;
};

/**
 * Wrap any subtree that requires authentication. Redirects to /login when
 * not signed in. Shows NoAccess when signed in but lacking the required role.
 */
export function AuthGuard({ children, requireRole = "viewer" }: AuthGuardProps) {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <AppSkeleton />;

  const allowed =
    requireRole === "admin"  ? role === "admin" :
    requireRole === "editor" ? role === "admin" || role === "editor" :
                               role !== null;

  if (!allowed) return <NoAccess />;
  return <>{children}</>;
}
