"use client";

import { useEffect, useState } from "react";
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

const PUBLIC_ORIGIN_KEY = "mimo:publicOrigin";

const STATUS_META: Record<
  LocalOrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "⏳ Jarayonda (Yangi)",
    badgeClass: "bg-amber-500/15 text-amber-700",
  },
  confirmed: {
    label: "📦 Jarayonda (Tayyorlanmoqda)",
    badgeClass: "bg-blue-500/15 text-blue-700",
  },
  delivering: {
    label: "🚚 Jarayonda (Yo‘lda)",
    badgeClass: "bg-violet-500/15 text-violet-700",
  },
  delivered: {
    label: "✅ Yetkazildi",
    badgeClass: "bg-emerald-500/15 text-emerald-700",
  },
  cancelled: {
    label: "❌ Bekor qilindi",
    badgeClass: "bg-destructive/15 text-destructive",
  },
};

export function PartnerOrdersManager({ locale }: { locale: string }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  useMimoStoreTick();

  const [tab, setTab] = useState<"in_progress" | "delivered" | "all">(
    "in_progress",
  );
  const [qrOrder, setQrOrder] = useState<LocalOrder | null>(null);
  const [origin, setOrigin] = useState("http://localhost:3000");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(PUBLIC_ORIGIN_KEY);
    setOrigin((saved || window.location.origin).replace(/\/+$/, ""));
  }, []);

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
  const allOrders = shop ? mimoStore.getShopOrders(shop.id) : [];

  const inProgressOrders = allOrders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "confirmed" ||
      o.status === "delivering",
  );
  const deliveredOrders = allOrders.filter((o) => o.status === "delivered");

  const visibleOrders =
    tab === "in_progress"
      ? inProgressOrders
      : tab === "delivered"
        ? deliveredOrders
        : allOrders;

  const deliveredRevenue = deliveredOrders.reduce(
    (sum, o) => sum + o.totalAmount,
    0,
  );

  function getOrderConfirmUrl(order: LocalOrder) {
    const params = new URLSearchParams({
      b: order.buyerName,
      s: order.shopName,
      t: String(order.totalAmount),
    });
    return `${origin}/${locale}/order/confirm/${order.id}?${params.toString()}`;
  }

  function getOrderQrImg(order: LocalOrder) {
    const url = getOrderConfirmUrl(order);
    return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=10&ecc=M&data=${encodeURIComponent(url)}`;
  }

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
            🧾 Buyurtmalar boshqaruvi
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Qabul qilinmagan buyurtmalar <b>Jarayonda</b> turadi; QR-kod
            skanerlanganda yoki tasdiqlanganda <b>Yetkazildi</b> ga o‘tadi.
          </p>
        </div>

        {shop && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-right">
            <span className="block text-xs text-emerald-700">
              Yetkazilgan tushum
            </span>
            <span className="font-display text-lg font-bold text-emerald-800">
              {deliveredRevenue.toLocaleString("uz-UZ")} so‘m
            </span>
          </div>
        )}
      </div>

      {!shop ? (
        <Card className="border-2 border-dashed border-primary/40 bg-primary/5 p-6">
          <CardTitle>Avval do‘koningizni yarating</CardTitle>
          <CardDescription className="mt-1">
            Buyurtmalarni ko‘rish uchun do‘kon ma'lumotlarini kiriting.
          </CardDescription>
          <div className="mt-4">
            <Button asChild>
              <Link href={`/${locale}/partner/shop`}>Do‘kon ochish →</Link>
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* ASOSIY TABLAR: JARAYONDA / YETKAZILDI / BARCHASI */}
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("in_progress")}
              className={
                tab === "in_progress"
                  ? "rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-sm"
                  : "rounded-full bg-muted px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              ⏳ Jarayonda ({inProgressOrders.length})
            </button>

            <button
              type="button"
              onClick={() => setTab("delivered")}
              className={
                tab === "delivered"
                  ? "rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm"
                  : "rounded-full bg-muted px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              ✅ Yetkazildi ({deliveredOrders.length})
            </button>

            <button
              type="button"
              onClick={() => setTab("all")}
              className={
                tab === "all"
                  ? "rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                  : "rounded-full bg-muted px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              Barchasi ({allOrders.length})
            </button>
          </div>

          {visibleOrders.length === 0 ? (
            <Card className="p-8 text-center">
              <CardTitle>
                {tab === "in_progress"
                  ? "Jarayondagi buyurtmalar yo‘q"
                  : tab === "delivered"
                    ? "Hali yetkazilgan buyurtmalar yo‘q"
                    : "Buyurtmalar mavjud emas"}
              </CardTitle>
              <CardDescription className="mt-1">
                Xaridorlar do‘kondan buyurtma berganda bu yerda avtomatik paydo
                bo‘ladi.
              </CardDescription>
            </Card>
          ) : (
            <div className="space-y-4">
              {visibleOrders.map((order) => {
                const meta = STATUS_META[order.status];
                const isDelivered = order.status === "delivered";

                return (
                  <Card
                    key={order.id}
                    className={`p-5 md:p-6 ${
                      isDelivered
                        ? "border-emerald-500/30 bg-emerald-500/[0.03]"
                        : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Sana:{" "}
                          {new Date(order.createdAt).toLocaleString("uz-UZ")}
                        </p>
                      </div>

                      <span className="font-display text-xl font-bold text-primary">
                        {order.totalAmount.toLocaleString("uz-UZ")} so‘m
                      </span>
                    </div>

                    {/* XARIDOR MA'LUMOTLARI */}
                    <div className="mt-4 grid gap-3 rounded-xl bg-muted/40 p-3.5 text-sm sm:grid-cols-3">
                      <div>
                        <span className="block text-xs text-muted-foreground">
                          Xaridor:
                        </span>
                        <span className="font-semibold">{order.buyerName}</span>
                      </div>
                      <div>
                        <span className="block text-xs text-muted-foreground">
                          Telefon:
                        </span>
                        <a
                          href={`tel:${order.buyerPhone}`}
                          className="font-semibold text-primary hover:underline"
                        >
                          {order.buyerPhone || "Kiritilmagan"}
                        </a>
                      </div>
                      <div>
                        <span className="block text-xs text-muted-foreground">
                          Manzil:
                        </span>
                        <span className="font-medium">
                          {order.buyerAddress || "Kiritilmagan"}
                        </span>
                      </div>
                    </div>

                    {order.note && (
                      <p className="mt-2.5 text-xs text-muted-foreground">
                        💬 Izoh: <b className="text-foreground">{order.note}</b>
                      </p>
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
                            {(item.price * item.quantity).toLocaleString(
                              "uz-UZ",
                            )}{" "}
                            so‘m
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* AMALLAR VA QR-KOD */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
                      {!isDelivered && order.status !== "cancelled" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setQrOrder(order)}
                        >
                          📱 Qabul qilish QR-kodini ko‘rsatish
                        </Button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-700">
                          {isDelivered
                            ? "✓ Xaridor tomonidan qabul qilingan"
                            : ""}
                        </span>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {order.status === "pending" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              mimoStore.updateOrderStatus(order.id, "confirmed")
                            }
                          >
                            📦 Tayyorlashga olish
                          </Button>
                        )}
                        {(order.status === "pending" ||
                          order.status === "confirmed") && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              mimoStore.updateOrderStatus(
                                order.id,
                                "delivering",
                              )
                            }
                          >
                            🚚 Kuryerga berish
                          </Button>
                        )}
                        {!isDelivered && order.status !== "cancelled" && (
                          <Button
                            size="sm"
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                            onClick={() =>
                              mimoStore.updateOrderStatus(order.id, "delivered")
                            }
                          >
                            ✅ Yetkazildi deb belgilash
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* BUYURTMA QR-KODI MODALI (XARIDOR SKANERLASHI UCHUN) */}
      {qrOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <Card className="w-full max-w-sm p-6 text-center shadow-2xl">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {qrOrder.id}
            </span>
            <CardTitle className="mt-2 text-xl">
              Buyurtmani topshirish QR-kodi
            </CardTitle>
            <CardDescription className="mt-1">
              Xaridor (<b>{qrOrder.buyerName}</b>) kamerasi bilan ushbu QR-kodni
              skanerlasa, buyurtma avtomatik <b>Yetkazildi</b> holatiga o‘tadi.
            </CardDescription>

            <div className="my-5 flex justify-center rounded-2xl border border-border bg-white p-4">
              <img
                src={getOrderQrImg(qrOrder)}
                alt={`Order QR ${qrOrder.id}`}
                className="h-52 w-52"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Button
                className="bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() => {
                  mimoStore.updateOrderStatus(qrOrder.id, "delivered");
                  setQrOrder(null);
                }}
              >
                ✅ Qo‘lda "Yetkazildi" qilish
              </Button>
              <Button variant="outline" onClick={() => setQrOrder(null)}>
                Yopish
              </Button>
            </div>
          </Card>
        </div>
      )}
    </main>
  );
}
