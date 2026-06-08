import type { Role } from "./roles";

/**
 * Dev-only authentication bypass — lets the app run locally without going
 * through the Google login wall (handy for automated/manual checking, e.g. an
 * agent driving the UI).
 *
 * When active, `useAuth` signs in **anonymously** to obtain a real Firebase
 * token (so uid-scoped Firestore data actually reads/writes) and forces
 * `DEV_AUTH_ROLE` so the UI role-gates open.
 *
 * Hard safety net: the flag is only honoured when NODE_ENV !== "production".
 * Because NEXT_PUBLIC_* vars are inlined at build time, a production build
 * with the flag unset compiles `DEV_AUTH_BYPASS` down to the constant `false`
 * and the bypass code paths are dead-code-eliminated. Never set this flag in
 * a deployed environment.
 *
 * Note: anonymous users carry no role claim, so writes that require a real
 * editor/admin claim on the *server* (custom-claim-gated callables) stay
 * blocked. Client Firestore writes work because the rules see the forced role
 * only in the UI — the emulator/prod rules still read the real token. Use this
 * for navigating and reading, not for asserting production write-permissions.
 *
 * Requires the Anonymous provider enabled in Firebase Console → Authentication.
 */

const FLAG = process.env.NEXT_PUBLIC_DEV_AUTH_BYPASS;

export const DEV_AUTH_BYPASS =
  process.env.NODE_ENV !== "production" && (FLAG === "1" || FLAG === "true");

const ALLOWED_ROLES = ["admin", "editor", "viewer"] as const;

const requested = process.env.NEXT_PUBLIC_DEV_AUTH_ROLE as
  | (typeof ALLOWED_ROLES)[number]
  | undefined;

/** Role the bypass pretends to have in the UI (default: admin). */
export const DEV_AUTH_ROLE: Exclude<Role, null> =
  requested && ALLOWED_ROLES.includes(requested) ? requested : "admin";
