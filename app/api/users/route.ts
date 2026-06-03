import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { verifyRequest } from "@/lib/auth/verify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyRequest(req, "admin");
  } catch (res) {
    if (res instanceof Response) return res;
    throw res;
  }

  // List the first 1000 users; if you need more, paginate via pageToken.
  const list = await adminAuth().listUsers(1000);
  const rows = list.users.map((u) => ({
    uid:         u.uid,
    email:       u.email ?? null,
    displayName: u.displayName ?? null,
    role:        (u.customClaims?.role as string | undefined) ?? null,
  }));
  return NextResponse.json(rows);
}
