"use client";

import Link from "next/link";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { getFirebaseServices } from "@/lib/firebase/client";
import { useAuthUser } from "./use-auth-user";

/** Bosh sahifadagi tugmalar: kirgan bo'lsa "Kabinetga o'tish" + "Chiqish", aks holda "Boshlash" + "Kirish". */
export function HomeAuthButtons({
  locale,
  startLabel,
  loginLabel,
  openLabel,
  signOutLabel,
}: {
  locale: string;
  startLabel: string;
  loginLabel: string;
  openLabel: string;
  signOutLabel: string;
}) {
  const { user, loading } = useAuthUser();

  if (!loading && user) {
    return (
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button size="lg" asChild>
          <Link href={`/${locale}/app`}>{openLabel}</Link>
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={() => signOut(getFirebaseServices().auth)}
        >
          {signOutLabel}
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Button size="lg" asChild>
        <Link href={`/${locale}/register`}>{startLabel}</Link>
      </Button>
      <Button size="lg" variant="outline" asChild>
        <Link href={`/${locale}/login`}>{loginLabel}</Link>
      </Button>
    </div>
  );
}
