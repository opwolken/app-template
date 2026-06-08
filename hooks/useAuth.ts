"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signInAnonymously, signOut as firebaseSignOut, type User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase/client";
import type { Role } from "@/lib/auth/roles";
import { DEV_AUTH_BYPASS, DEV_AUTH_ROLE } from "@/lib/auth/devBypass";

export type AuthState = {
  user: User | null;
  role: Role;
  loading: boolean;
  isAdmin: boolean;
  isEditor: boolean;
  isViewer: boolean;
  signIn: () => Promise<unknown>;
  signOut: () => Promise<void>;
  refresh: () => Promise<string | undefined>;
};

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Dev bypass: anonymous users carry no role claim, so force one.
        if (DEV_AUTH_BYPASS) {
          setRole(DEV_AUTH_ROLE);
        } else {
          const token = await u.getIdTokenResult();
          setRole((token.claims.role as Role) ?? null);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });

    // Dev bypass: silently obtain a real (anonymous) token so the login wall
    // is skipped and uid-scoped Firestore data works. No-op in production.
    if (DEV_AUTH_BYPASS && !auth.currentUser) {
      signInAnonymously(auth).catch((e) => {
        console.warn(
          "[dev-auth-bypass] anonymous sign-in failed — enable the Anonymous " +
            "provider in Firebase Console → Authentication → Sign-in method.",
          e,
        );
      });
    }

    return unsub;
  }, []);

  return {
    user,
    role,
    loading,
    isAdmin:  role === "admin",
    isEditor: role === "admin" || role === "editor",
    isViewer: role !== null,
    signIn:   () => signInWithPopup(auth, googleProvider),
    signOut:  () => firebaseSignOut(auth),
    refresh:  () => auth.currentUser?.getIdToken(true) ?? Promise.resolve(undefined),
  };
}
