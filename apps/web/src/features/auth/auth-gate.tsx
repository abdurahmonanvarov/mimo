"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthUser } from "./use-auth-user";

/**
 * Kirmagan foydalanuvchini /login ga qaytaradi.
 * ESLATMA: bu faqat qulaylik (UI). Haqiqiy himoya Firestore rules va server tekshiruvida bo'ladi.
 */
export function AuthGate({
  locale,
  loadingText,
  children,
}: {
  locale: string;
  loadingText: string;
  children: ReactNode;
}) {
  const { user, loading } = useAuthUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace(`/${locale}/login`);
  }, [loading, user, locale, router]);

  if (loading || !user) {
    return (
      <p
        role="status"
        className="container py-16 text-center text-sm text-muted-foreground"
      >
        {loadingText}
      </p>
    );
  }
  return <>{children}</>;
}
