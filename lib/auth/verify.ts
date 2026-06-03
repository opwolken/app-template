import "server-only";
import { adminAuth } from "@/lib/firebase/admin";
import type { Role } from "@/lib/auth/roles";

export type VerifiedRequest = { uid: string; role: Role };

/**
 * Verify the Authorization Bearer token on a route handler request and
 * enforce the minimum required role. Throws a Response on failure.
 */
export async function verifyRequest(req: Request, requiredRole: Role = "viewer"): Promise<VerifiedRequest> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Response("Unauthorized", { status: 401 });

  const decoded = await adminAuth().verifyIdToken(token);
  const role = (decoded.role as Role) ?? null;

  const allowed =
    requiredRole === "admin"  ? role === "admin" :
    requiredRole === "editor" ? role === "admin" || role === "editor" :
    requiredRole === "viewer" ? role !== null :
    /* requiredRole === null */ true;

  if (!allowed) throw new Response("Forbidden", { status: 403 });
  return { uid: decoded.uid, role };
}
