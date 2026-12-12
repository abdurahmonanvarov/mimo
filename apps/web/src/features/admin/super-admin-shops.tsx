"use client";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";

export function SuperAdminShopsManager() {
  useMimoStoreTick();

  const shops = mimoStore.getShops();
  const orders = mimoStore.getOrders();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">
          🏪 Do‘konlar va To‘lov Tariflari ({shops.length})
        </h2>
        <p className="text-xs text-muted-foreground">
          Har bir do‘kon uchun komissiya rejasini tanlang:{" "}
          <b>5 000 so‘m / buyurtma</b> yoki{" "}
          <b>200 000 so‘m / oylik cheksiz obuna</b>.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {shops.map((shop) => {
          const shopOrders = orders.filter(
            (o) => o.shopId === shop.id && o.status !== "cancelled",
          );
          const salesTotal = shopOrders.reduce((s, o) => s + o.totalAmount, 0);
          const feeTotal = shopOrders.reduce(
            (s, o) => s + (o.platformFee ?? 5000),
            0,
          );
          const isMonthly = shop.billingPlan === "monthly";

          return (
            <Card key={shop.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-lg">🏪 {shop.name}</CardTitle>
                  <CardDescription className="mt-1">
                    {shop.city} · {shop.category} · 📧 {shop.email || "-"} · 📞{" "}
                    {shop.phone || "-"}
                  </CardDescription>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isMonthly
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-indigo-500/15 text-indigo-700"
                  }`}
                >
                  {isMonthly ? "Oylik 200 000 so‘m" : "5 000 so‘m / buyurtma"}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-muted/40 p-3 text-center text-xs">
                <div>
                  <span className="block text-muted-foreground">
                    Buyurtmalar
                  </span>
                  <b className="text-sm">{shopOrders.length} ta</b>
                </div>
                <div>
                  <span className="block text-muted-foreground">
                    Do‘kon savdosi
                  </span>
                  <b className="text-sm">
                    {salesTotal.toLocaleString("uz-UZ")} so‘m
                  </b>
                </div>
                <div>
                  <span className="block text-muted-foreground">
                    Platforma ulushi
                  </span>
                  <b className="text-sm text-emerald-700">
                    {feeTotal.toLocaleString("uz-UZ")} so‘m
                  </b>
                </div>
              </div>

              {isMonthly && shop.subscriptionUntil && (
                <p className="mt-2 text-xs text-emerald-700">
                  ✓ Oylik obuna muddati:{" "}
                  <b>
                    {new Date(shop.subscriptionUntil).toLocaleDateString(
                      "uz-UZ",
                    )}
                  </b>{" "}
                  gacha
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-border/60 pt-3">
                <Button
                  size="sm"
                  variant={!isMonthly ? "default" : "outline"}
                  onClick={() =>
                    mimoStore.updateShopBilling(shop.id, "per_order")
                  }
                >
                  5 000 so‘m / buyurtma
                </Button>
                <Button
                  size="sm"
                  variant={isMonthly ? "default" : "outline"}
                  onClick={() =>
                    mimoStore.updateShopBilling(shop.id, "monthly", 30)
                  }
                >
                  Oylik 200 000 so‘m (+30 kun)
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
