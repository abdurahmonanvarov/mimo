"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAuthUser } from "@/features/auth/use-auth-user";
import { getFirebaseServices } from "@/lib/firebase/client";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";

export function PartnerDashboard({ locale }: { locale: string }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  useMimoStoreTick();

  const [confirmSignOut, setConfirmSignOut] = useState(false);

  useEffect(() => {
    if (!confirmSignOut) return;
    const id = setTimeout(() => setConfirmSignOut(false), 6000);
    return () => clearTimeout(id);
  }, [confirmSignOut]);

  if (loading) {
    return (
      <main className="container py-12">
        <p className="text-sm text-muted-foreground">Yuklanmoqda...</p>
      </main>
    );
  }

  if (!user) {
    router.replace(`/${locale}/login`);
    return null;
  }

  const shop = mimoStore.getShopByOwner(user.uid);
  const products = shop ? mimoStore.getProductsByShop(shop.id) : [];
  const orders = shop ? mimoStore.getShopOrders(shop.id) : [];

  function switchToBuyer() {
    if (!user) return;
    mimoStore.setUserRole(user.uid, "user");
    router.push(`/${locale}/app`);
  }

  async function handleConfirmSignOut() {
    await signOut(getFirebaseServices().auth);
    router.replace(`/${locale}/login`);
  }

  return (
    <main className="container py-8 md:py-12">
      {/* ROL ALMASHTIRISH PANELI */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-500/20 bg-violet-500/5 p-3.5">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-muted-foreground">Joriy rol:</span>
          <span className="rounded-full bg-violet-600 px-3 py-0.5 text-xs font-semibold text-white">
            🏪 Sotuvchi (Hamkor)
          </span>
        </div>

        <Button size="sm" variant="outline" onClick={switchToBuyer}>
          🛍️ Xaridor kabinetiga o‘tish →
        </Button>
      </div>

      <div>
        <h1 className="font-display text-3xl font-semibold">
          {shop ? shop.name : "Sotuvchi boshqaruv paneli"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {shop
            ? `${shop.city} · ${shop.category}`
            : "Savdoni boshlash uchun avval do‘koningiz ma'lumotlarini kiriting."}
        </p>
      </div>

      {!shop && (
        <Card className="mt-8 border-2 border-dashed border-primary/40 bg-primary/5">
          <CardTitle>1-qadam: Do‘koningizni yarating</CardTitle>
          <CardDescription className="mt-1">
            Mahsulot joylash va buyurtma olish uchun do‘kon nomi, shahar va
            aloqa raqamingizni kiriting.
          </CardDescription>
          <div className="mt-4">
            <Link href={`/${locale}/partner/shop`}>
              <Button>Do‘kon yaratish →</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* STATISTIKA */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardDescription>Jami mahsulotlar</CardDescription>
          <CardTitle className="mt-1 text-3xl">{products.length}</CardTitle>
        </Card>
        <Card>
          <CardDescription>Kelgan buyurtmalar</CardDescription>
          <CardTitle className="mt-1 text-3xl">{orders.length}</CardTitle>
        </Card>
        <Card>
          <CardDescription>Do‘kon holati</CardDescription>
          <CardTitle className="mt-1 text-xl text-primary">
            {shop ? "Faol" : "Yaratilmagan"}
          </CardTitle>
        </Card>
      </div>

      {/* BO'LIMLAR */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href={`/${locale}/partner/shop`} className="block">
          <Card className="h-full transition-shadow hover:shadow-soft">
            <CardTitle>🏪 Mening do‘konim</CardTitle>
            <CardDescription>
              Do‘kon nomi, tavsifi, manzili va telefon raqamini boshqarish
            </CardDescription>
          </Card>
        </Link>

        <Link href={`/${locale}/partner/products`} className="block">
          <Card className="h-full transition-shadow hover:shadow-soft">
            <CardTitle>📦 Mahsulotlarim ({products.length})</CardTitle>
            <CardDescription>
              Yangi mahsulot qo‘shish, narx va qoldiqlarni tahrirlash
            </CardDescription>
          </Card>
        </Link>

        <Link href={`/${locale}/partner/orders`} className="block">
          <Card className="h-full transition-shadow hover:shadow-soft">
            <CardTitle>🧾 Buyurtmalar ({orders.length})</CardTitle>
            <CardDescription>
              Mijozlardan tushgan buyurtmalarni qabul qilish va yetkazish
            </CardDescription>
          </Card>
        </Link>
      </div>

      {/* ENG PASTKI QISM: HISOBDAN CHIQISH */}
      <div className="mt-16 border-t border-border/70 pt-6">
        {!confirmSignOut ? (
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              Do‘kon va mahsulot ma'lumotlaringiz saqlanib qoladi.
            </p>
            <Button
              size="sm"
              variant="ghost"
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setConfirmSignOut(true)}
            >
              Hisobdan chiqish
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
