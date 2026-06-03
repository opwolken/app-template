/**
 * Bootstrap-script: zet `role: "admin"` als custom claim op een gebruiker.
 *
 * Gebruik (eenmalig, na de eerste login via /login):
 *   npm run bootstrap-admin -- --uid=<YOUR_UID>
 *
 * Vereist in .env.local:
 *   FIREBASE_PROJECT_ID=
 *   FIREBASE_CLIENT_EMAIL=
 *   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----\n"
 */
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  try {
    const text = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of text.split("\n")) {
      const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
      if (!m) continue;
      let value = m[2];
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      if (!process.env[m[1]]) process.env[m[1]] = value;
    }
  } catch {
    // ignore — vars kunnen ook al in shell staan
  }
}

function getUidArg(): string {
  const arg = process.argv.find((a) => a.startsWith("--uid="));
  if (!arg) {
    console.error("Missing --uid=<UID> argument.");
    process.exit(1);
  }
  return arg.replace("--uid=", "").trim();
}

async function main() {
  loadEnvLocal();
  const uid = getUidArg();

  const projectId   = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey  = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    console.error("Missing FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY in .env.local");
    process.exit(1);
  }

  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });

  const user = await getAuth().getUser(uid);
  await getAuth().setCustomUserClaims(uid, { role: "admin" });

  console.log(`✓ Set role 'admin' on user ${user.email ?? uid}`);
  console.log("  Reload the app (or sign out + back in) to refresh your claim cache.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
