import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * FIREBASE ADMIN (faqat server). Admin SDK Firestore Rules'ni CHETLAB O'TADI,
 * shuning uchun har bir server funksiyasida avtorizatsiya alohida tekshiriladi.
 * Kalitlar `.env.local` dan: FIREBASE_ADMIN_* (apps/web/.env.example).
 */
export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
      (process.env.FIREBASE_ADMIN_PROJECT_ID &&
        process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
        process.env.FIREBASE_ADMIN_PRIVATE_KEY),
  );
}

function getAdminApp(): App {
  if (getApps().length) return getApps()[0]!;
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId: process.env.FIREBASE_ADMIN_PROJECT_ID ?? "demo-mimo" });
  }
  if (!isAdminConfigured()) {
    throw new Error("Firebase Admin sozlanmagan (FIREBASE_ADMIN_* o'zgaruvchilarini kiriting).");
  }
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL!,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    }),
  });
}

export const adminAuth = () => getAuth(getAdminApp());
export const adminDb = () => getFirestore(getAdminApp());
