"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAuthUser } from "@/features/auth/use-auth-user";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";

export function PartnerProductsManager({ locale }: { locale: string }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  useMimoStoreTick();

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

  return (
    <main className="container py-8 md:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/${locale}/partner`}
            className="text-sm font-medium text-muted-foreground hover:text-primary"
          >
            ← Sotuvchi kabineti
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold md:text-3xl">
            📦 Mening mahsulotlarim ({products.length})
          </h1>
        </div>

        {shop && (
          <Button asChild>
            <Link href={`/${locale}/partner/products/new`}>
              + Yangi mahsulot
            </Link>
          </Button>
        )}
      </div>

      {!shop ? (
        <Card className="border-2 border-dashed border-primary/40 bg-primary/5 p-6">
          <CardTitle>Avval do‘koningizni yarating</CardTitle>
          <CardDescription className="mt-1">
            Mahsulot qo‘shishdan oldin do‘kon nomini kiritishingiz kerak.
          </CardDescription>
          <div className="mt-4">
            <Button asChild>
              <Link href={`/${locale}/partner/shop`}>Do‘kon ochish →</Link>
            </Button>
          </div>
        </Card>
      ) : products.length === 0 ? (
        <Card className="p-8 text-center">
          <CardTitle>Hozircha mahsulotlar yo‘q</CardTitle>
          <CardDescription className="mt-1">
            Birinchi mahsulotingizni qo‘shing — u darhol do‘kon vitrinasida
            ko‘rinadi.
          </CardDescription>
          <div className="mt-5">
            <Button asChild>
              <Link href={`/${locale}/partner/products/new`}>
                + Birinchi mahsulotni qo‘shish
              </Link>
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between">
              <div>
                <div className="mb-3 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-muted/50">
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl">🎁</span>
                  )}
                </div>

                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  {p.category}
                </span>
                <CardTitle className="mt-2 text-lg">{p.title}</CardTitle>
                <CardDescription className="mt-1 line-clamp-2">
                  {p.description || "Tavsif kiritilmagan"}
                </CardDescription>
              </div>

              <div className="mt-4 border-t border-border/70 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-primary">
                    {p.price.toLocaleString("uz-UZ")} so‘m
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Qoldiq: {p.stock} ta
                  </span>
                </div>

                <div className="mt-3 flex justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => mimoStore.deleteProduct(p.id)}
                  >
                    O‘chirish
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
