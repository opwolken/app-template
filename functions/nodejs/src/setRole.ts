import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { z } from "zod";

const REGION = "europe-west4";

const inputSchema = z.object({
  uid:  z.string().min(1),
  role: z.enum(["admin", "editor", "viewer"]).nullable(),
});

/**
 * Admin-only callable that sets a role custom claim on a user. Writes an
 * audit-log entry. Self-promotion to a higher role is allowed for the
 * bootstrap admin (the first one).
 */
export const setRole = onCall({ region: REGION, maxInstances: 5 }, async (request) => {
  const callerRole = request.auth?.token.role;
  if (callerRole !== "admin") {
    throw new HttpsError("permission-denied", "Only admins can set roles.");
  }

  const parsed = inputSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError("invalid-argument", parsed.error.message);
  }
  const { uid, role } = parsed.data;

  await getAuth().setCustomUserClaims(uid, role ? { role } : null);

  await getFirestore()
    .collection("audit").doc("role-changes").collection("entries")
    .add({
      uid,
      role,
      changedBy: request.auth!.uid,
      changedAt: FieldValue.serverTimestamp(),
    });

  return { ok: true };
});
