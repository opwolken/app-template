import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { initializeFirestore, getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import { getFunctions, type Functions } from "firebase/functions";

const config = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const REGION = process.env.NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION ?? "europe-west4";

export const app: FirebaseApp = getApps()[0] ?? initializeApp(config);

export const auth: Auth = getAuth(app);

// `ignoreUndefinedProperties` lets us pass optional fields as `undefined`
// (empty form inputs) without Firestore rejecting the write — undefined keys
// are simply omitted instead of throwing. try/catch guards against Next.js
// Fast Refresh re-initializing the same app instance.
function initDb(a: FirebaseApp): Firestore {
  try {
    return initializeFirestore(a, { ignoreUndefinedProperties: true });
  } catch {
    return getFirestore(a);
  }
}

export const db: Firestore = initDb(app);
export const storage: FirebaseStorage = getStorage(app);
export const functions: Functions = getFunctions(app, REGION);

export const googleProvider = new GoogleAuthProvider();
