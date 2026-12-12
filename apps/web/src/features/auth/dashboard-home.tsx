"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";
import {
  isSuperAdminEmail,
  mimoStore,
  useMimoStoreTick,
  type AppCabinetRole,
} from "@/lib/storage/mimo-store";
import { RoleSelector } from "./role-selector";
import { useAuthUser } from "./use-auth-user";

const CARDS = [
  { key: "moments", href: "/app/moments" },
  { key: "together", href: "/app/together" },
  { key: "chat", href: "/app/chat" },
  { key: "shop", href: "/shop" },
] as const;

export function DashboardHome({
  locale,
  t,
  modules,
}: {
  locale: string;
  t: Dictionary["dashboard"];
  modules: Dictionary["modules"];
}) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  useMimoStoreTick();

  const [role, setRole] = useState<AppCabinetRole | null | undefined>(
    undefined,
  );
  const [forceSelectRole, setForceSelectRole] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setRole(null);
      return;
    }
    mimoStore.syncUserDirectory({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
    });
    setRole(mimoStore.getUserRole(user.uid));
  }, [user, loading]);

  // Tasdiqlash oynasi 6 soniyada o'zi yopiladi
  useEffect(() => {
    if (!confirmSignOut) return;
    const id = setTimeout(() => setConfirmSignOut(false), 6000);
    return () => clearTimeout(id);
  }, [confirmSignOut]);

  const name = user?.displayName || user?.email || "";
  const isSuperAdmin = isSuperAdminEmail(user?.email);

  async function handleConfirmSignOut() {
    await signOut(getFirebaseServices().auth);
    router.replace(`/${locale}/login`);
  }

  function switchToSeller() {
    if (!user) return;
    mimoStore.setUserRole(user.uid, "partner_owner");
    setRole("partner_owner");
    router.push(`/${locale}/partner`);
  }

  if (loading || role === undefined) {
    return (
      <main className="container py-12">
        <p className="text-sm text-muted-foreground">Yuklanmoqda...</p>
      </main>
    );
  }

  if (user && (role === null || forceSelectRole)) {
    return (
      <main className="container py-8 md:py-12">
        <RoleSelector
          uid={user.uid}
          name={name}
          locale={locale}
          onSelected={(newRole) => {
            setRole(newRole);
            setForceSelectRole(false);
          }}
        />
      </main>
    );
  }

  const ordersCount = user ? mimoStore.getBuyerOrders(user.uid).length : 0;

  return (
    <main className="container py-8 md:py-12">
      {/* ROL ALMASHTIRISH VA SUPER ADMIN PANELI */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-muted-foreground">Joriy rol:</span>
          <span className="rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold text-white">
            🛍️ Foydalanuvchi (Xaridor)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <Button
              size="sm"
              className="bg-amber-500 text-white hover:bg-amber-600"
              asChild
            >
              <Link href={`/${locale}/admin`}>👑 Super Admin</Link>
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setForceSelectRole(true)}
          >
            🔄 Rolni tanlash
          </Button>
          <Button size="sm" onClick={switchToSeller}>
            🏪 Sotuvchi kabinetiga o‘tish →
          </Button>
        </div>
      </div>

      {/* SARLAVHA */}
      <div>
        <h1 className="font-display text-3xl font-semibold md:text-4xl">
          {t.hello}, {name}!
        </h1>
        <p className="mt-2 text-muted-foreground">{t.subtitle}</p>
      </div>

      {/* PROFIL VA BUYURTMALAR */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href={`/${locale}/app/profile`} className="block rounded-lg">
          <Card className="h-full border-primary/20 bg-primary/5 transition-shadow hover:shadow-soft">
            <CardTitle>👤 Mening profilim</CardTitle>
            <CardDescription>
              Ism, telefon raqam va yetkazib berish manzilini tahrirlash
            </CardDescription>
          </Card>
        </Link>

        <Link href={`/${locale}/app/orders`} className="block rounded-lg">
          <Card className="h-full border-primary/20 bg-primary/5 transition-shadow hover:shadow-soft">
            <CardTitle>📦 Buyurtmalarim ({ordersCount})</CardTitle>
            <CardDescription>
              Berilgan buyurtmalar holati va xaridlar tarixini ko‘rish
            </CardDescription>
          </Card>
        </Link>
      </div>

      {/* ASOSIY MODULLAR */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CARDS.map(({ key, href }) => (
          <Link
            key={key}
            href={`/${locale}${href}`}
            className="block rounded-lg"
          >
            <Card className="h-full transition-shadow hover:shadow-soft">
              <CardTitle>{modules[key].name}</CardTitle>
              <CardDescription>{modules[key].desc}</CardDescription>
            </Card>
          </Link>
        ))}
      </div>

      {/* ENG PASTKI QISM: HISOBDAN CHIQISH (TASODIFIY BOSILISHDAN HIMOYALANGAN) */}
      <div className="mt-16 border-t border-border/70 pt-6">
        {!confirmSignOut ? (
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              Ma'lumotlaringiz saqlanib qoladi, qayta kirganingizda tiklanadi.
            </p>
            <Button
              size="sm"
              variant="ghost"
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setConfirmSignOut(true)}
            >
              {t.signOut}
            </Button>
          </div>
        ) : (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm"
          >
            <span className="font-medium text-destructive">
              ⚠️ Haqiqatan ham hisobdan chiqmoqchimisiz?
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setConfirmSignOut(false)}
              >
                Bekor qilish
              </Button>
              <Button
                size="sm"
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleConfirmSignOut}
              >
                Ha, chiqish
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
