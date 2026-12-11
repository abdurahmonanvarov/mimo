"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mimoStore } from "@/lib/storage/mimo-store";

export function OrderQrConfirmView({
  locale,
  orderId,
}: {
  locale: string;
  orderId: string;
}) {
  const searchParams = useSearchParams();
  const [confirmed, setConfirmed] = useState(false);

  const buyerName = searchParams.get("b") || "Hurmatli mijoz";
  const shopName = searchParams.get("s") || "MIMO Do‘kon";
  const totalAmount = Number(searchParams.get("t") || 0);

  useEffect(() => {
    // QR skanerlangan zahoti buyurtmani "Yetkazildi" holatiga o'tkazamiz
    mimoStore.updateOrderStatus(orderId, "delivered");
    setConfirmed(true);
  }, [orderId]);

  const existingOrder = mimoStore.getOrders().find((o) => o.id === orderId);

  return (
    <main className="container max-w-md py-14 md:py-20">
      <Card className="border-2 border-emerald-500/30 bg-gradient-to-b from-emerald-500/10 via-background to-background p-8 text-center shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-3xl">
          ✅
        </div>

        <span className="mt-4 inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700">
          {confirmed ? "QR-kod tasdiqlandi" : "Tasdiqlanmoqda..."}
        </span>

        <h1 className="mt-3 font-display text-2xl font-bold">
          Buyurtma muvaffaqiyatli qabul qilindi!
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          <b>{existingOrder?.buyerName || buyerName}</b>,{" "}
          <b>{existingOrder?.shopName || shopName}</b> do‘konidan berilgan{" "}
          <span className="font-semibold text-foreground">{orderId}</span>{" "}
          raqamli buyurtmangiz holati <b>"Yetkazildi"</b> deb yangilandi.
        </p>

        {(existingOrder?.totalAmount || totalAmount > 0) && (
          <div className="mt-5 rounded-xl bg-muted/50 p-3 text-sm">
            <span className="text-muted-foreground">Buyurtma summasi: </span>
            <b className="text-primary">
              {(existingOrder?.totalAmount ?? totalAmount).toLocaleString(
                "uz-UZ",
              )}{" "}
              so‘m
            </b>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <Button asChild>
            <Link href={`/${locale}/app/orders`}>
              📦 Buyurtmalarimga o‘tish
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/${locale}/shop`}>🛍️ Do‘konga qaytish</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
