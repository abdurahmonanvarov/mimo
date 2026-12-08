import { NextResponse } from "next/server";
import { firebaseMode } from "@/lib/firebase/config";
import { isAdminConfigured } from "@/server/firebase-admin";

export const dynamic = "force-dynamic";

/** Sozlamalar holatini ko'rsatadi (hech qanday maxfiy qiymatsiz). */
export function GET() {
  return NextResponse.json({
    ok: true,
    firebaseClientMode: firebaseMode,
    firebaseAdminConfigured: isAdminConfigured(),
  });
}
