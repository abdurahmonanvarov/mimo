"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAuthUser } from "@/features/auth/use-auth-user";
import {
  mimoStore,
  useMimoStoreTick,
  type LocalOrder,
  type LocalOrderStatus,
} from "@/lib/storage/mimo-store";

const BUYER_STATUS_META: Record<
  LocalOrderStatus,
  { label: string; step: number; badgeClass: string }
> = {
  pending: {
    label: "⏳ Sotuvchi tasdiqlashi kutilmoqda",
    step: 1,
    badgeClass: "bg-amber-500/15 text-amber-700",
  },
  confirmed: {
    label: "✅ Do‘kon buyurtmani qabul qildi",
    step: 2,
    badgeClass: "bg-blue-500/15 text-blue-700",
  },
  delivering: {
    label: "🚚 Kuryer yo‘lda",
    step: 3,
    badgeClass: "bg-violet-500/15 text-violet-700",
  },
  delivered: {
    label: "🎉 Yetkazib berildi",
    step: 4,
    badgeClass: "bg-emerald-500/15 text-emerald-700",
  },
  cancelled: {
    label: "❌ Bekor qilindi",
    step: 0,
    badgeClass: "bg-destructive/15 text-destructive",
  },
};

export function BuyerOrdersView({ locale }: { locale: string }) {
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

  const orders = mimoStore.getBuyerOrders(user.uid);

  function buildMailtoHref(order: LocalOrder): string {
    const itemsText = order.items
      .map(
        (i) =>
          `- ${i.title} (${i.quantity} ta) = ${(i.price * i.quantity).toLocaleString("uz-UZ")} so'm`,
      )
      .join("\n");

    const subject = encodeURIComponent(
      `Buyurtma ${order.id} bo'yicha — ${order.buyerName}`,
    );
    const body = encodeURIComponent(
      `Assalomu alaykum, ${order.shopName}!\n\n` +
        `Buyurtma raqami: ${order.id}\n` +
        `Xaridor: ${order.buyerName}\n` +
        `Telefon: ${order.buyerPhone}\n` +
        `Manzil: ${order.buyerAddress}\n\n` +
        `Mahsulotlar:\n${itemsText}\n\n` +
        `Jami summa: ${order.totalAmount.toLocaleString("uz-UZ")} so'm`,
    );
    return `mailto:${order.shopEmail}?subject=${subject}&body=${body}`;
  }

  return (
    <main className="container py-8 md:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/${locale}/app`}
            className="text-sm font-medium text-muted-foreground hover:text-primary"
          >
            ← Kabinetga qaytish
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold md:text-3xl">
            📦 Mening buyurtmalarim ({orders.length})
          </h1>
        </div>

        <Button asChild>
          <Link href={`/${locale}/shop`}>🛍️ Do‘konga o‘tish</Link>
        </Button>
      </div>

      {orders.length === 0 ? (
        <Card className="p-8 text-center">
          <CardTitle>Sizda hali buyurtmalar yo‘q</CardTitle>
          <CardDescription className="mt-1">
            Do‘kondan o‘zingizga yoqqan sovg‘a va mahsulotlarni tanlab buyurtma
            bering.
          </CardDescription>
          <div className="mt-5">
            <Button asChild>
              <Link href={`/${locale}/shop`}>Mahsulotlarni ko‘rish →</Link>
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const meta = BUYER_STATUS_META[order.status];
            return (
              <Card key={order.id} className="p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold">
                        {order.id}
                      </span>
                      <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                        🏪 {order.shopName}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Sana: {new Date(order.createdAt).toLocaleString("uz-UZ")}{" "}
                      · Manzil: {order.buyerAddress}
                    </p>
                  </div>

                  <span className="font-display text-xl font-bold text-primary">
                    {order.totalAmount.toLocaleString("uz-UZ")} so‘m
                  </span>
                </div>

                {/* BUYURTMA BOSQICHLARI INDIKATORI */}
                {meta.step > 0 && (
                  <div className="mt-4 grid grid-cols-4 gap-1.5">
                    {[
                      "1. Yuborildi",
                      "2. Tasdiqlandi",
                      "3. Yo‘lda",
                      "4. Yetkazildi",
                    ].map((label, i) => (
                      <div
                        key={label}
                        className={`rounded-lg px-2 py-1.5 text-center text-[11px] font-medium ${
                          i + 1 <= meta.step
                            ? "bg-primary/15 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {label}
                      </div>
                    ))}
                  </div>
                )}

                {/* MAHSULOTLAR */}
                <div className="mt-4 space-y-1.5">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between text-sm"
                    >
                      <span>
                        • {item.title}{" "}
                        <span className="text-muted-foreground">
                          × {item.quantity} ta
                        </span>
                      </span>
                      <span className="font-medium">
                        {(item.price * item.quantity).toLocaleString("uz-UZ")}{" "}
                        so‘m
                      </span>
                    </div>
                  ))}
                </div>

                {order.attachedPageId && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-pink-500/10 px-3 py-1 text-xs font-medium text-pink-700">
                    <span>
                      🎁 Biriktirilgan QR-tabrik:{" "}
                      <b>{order.attachedPageTitle}</b>
                    </span>
                    <Link
                      href={`/${locale}/m/${order.attachedPageId}`}
                      target="_blank"
                      className="underline"
                    >
                      Ko‘rish →
                    </Link>
                  </div>
                )}

                {/* AMALLAR */}
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-3">
                  {order.shopEmail && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={buildMailtoHref(order)}>
                        ✉️ Do‘kon emailiga yozish
                      </a>
                    </Button>
                  )}

                  {order.status !== "delivered" &&
                    order.status !== "cancelled" && (
                      <Button
                        size="sm"
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                        onClick={() =>
                          mimoStore.updateOrderStatus(order.id, "delivered")
                        }
                      >
                        ✅ Buyurtmani qabul qildim
                      </Button>
                    )}

                  {order.status === "pending" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() =>
                        mimoStore.updateOrderStatus(order.id, "cancelled")
                      }
                    >
                      Buyurtmani bekor qilish
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
