"use client";
import { httpsCallable } from "firebase/functions";
import { auth, functions } from "@/lib/firebase/client";
import type { Role } from "@/lib/auth/roles";
import { useAuth } from "./useAuth";

/**
 * Admin-only hook to assign a role to a user. Calls the `setRole` Cloud
 * Function. If the caller updates their own role, force a token refresh
 * so the new claim is reflected immediately.
 */
export function useSetRole() {
  const { refresh } = useAuth();
  const fn = httpsCallable<{ uid: string; role: Role }, { ok: boolean }>(functions, "setRole");

  return async (uid: string, role: Role): Promise<void> => {
    await fn({ uid, role });
    if (uid === auth.currentUser?.uid) await refresh();
  };
}
