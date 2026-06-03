"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase/client";
import type { Role } from "@/lib/auth/roles";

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
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const token = await u.getIdTokenResult();
        setRole((token.claims.role as Role) ?? null);
      } else {
        setRole(null);
      }
      setLoading(false);
    });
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
