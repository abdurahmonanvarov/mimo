"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAuthUser } from "@/features/auth/use-auth-user";
import {
  isSuperAdminEmail,
  mimoStore,
  SUPER_ADMIN_EMAIL,
} from "@/lib/storage/mimo-store";

const ADMIN_TABS = [
  { href: "/admin", label: "📊 Analitika va Diagrammalar" },
  { href: "/admin/users", label: "👥 Foydalanuvchilar va Adminlar" },
  { href: "/admin/shops", label: "🏪 Do‘konlar va Tariflar" },
  { href: "/admin/payments", label: "💳 To‘lovlar (9860...)" },
];

export function SuperAdminShell({
  locale,
  children,
}: {
  locale: string;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (user) {
      mimoStore.syncUserDirectory({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      });
    }
  }, [user]);

  if (loading) {
    return (
      <main className="container py-16 text-center">
        <p className="text-sm text-muted-foreground">
          Super Admin tekshirilmoqda...
        </p>
      </main>
    );
  }

  if (!user) {
    router.replace(`/${locale}/login`);
    return null;
  }

  // QAT'IY HIMOYA: Faqat dousolo9@gmail.com kirishi mumkin
  if (!isSuperAdminEmail(user.email)) {
    return (
      <main className="container max-w-md py-20 text-center">
        <Card className="border-destructive/40 bg-destructive/5 p-8">
          <div className="text-4xl">🔒</div>
          <CardTitle className="mt-3 text-xl text-destructive">
            Ruxsat berilmagan
          </CardTitle>
          <CardDescription className="mt-2">
            Ushbu bo‘lim faqat bosh Super Admin (<b>{SUPER_ADMIN_EMAIL}</b>)
            uchun mo‘ljallangan. Sizning akkauntingiz:{" "}
            <b>{user.email || "noma'lum"}</b>.
          </CardDescription>
          <div className="mt-6">
            <Button asChild>
              <Link href={`/${locale}/app`}>Kabinetga qaytish</Link>
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="container py-6 md:py-10">
      {/* SUPER ADMIN YUQORI BANNERI */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-primary/5 to-violet-500/10 p-4 md:p-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-500 px-3 py-0.5 text-xs font-bold text-white">
              👑 SUPER ADMIN
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              {user.email}
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-xl font-bold md:text-2xl">
            MIMO Bosh Boshqaruv Markazi
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link href={`/${locale}/app`}>🛍️ Xaridor kabineti</Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link href={`/${locale}/partner`}>🏪 Sotuvchi kabineti</Link>
          </Button>
        </div>
      </div>

      {/* SAHIFALAR NAVIGATSIYASI */}
      <nav className="mb-8 flex flex-wrap gap-2 border-b border-border pb-4">
        {ADMIN_TABS.map((tab) => {
          const full = `/${locale}${tab.href}`;
          const active = pathname === full;
          return (
            <Link
              key={tab.href}
              href={full}
              className={
                active
                  ? "rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm"
                  : "rounded-xl bg-muted px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </main>
  );
}
