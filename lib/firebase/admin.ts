import "server-only";
import { initializeApp, getApps, cert, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

let _app: App | undefined;

function init(): App {
  if (_app) return _app;
  const existing = getApps()[0];
  if (existing) return (_app = existing);

  _app = initializeApp({
    credential: cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey:  process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
  return _app;
}

export const adminApp     = (): App       => init();
export const adminAuth    = (): Auth      => getAuth(init());
export const adminDb      = (): Firestore => getFirestore(init());
export const adminStorage = (): Storage   => getStorage(init());
