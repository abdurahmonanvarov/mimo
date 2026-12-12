"use client";

import { useMemo, useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";

type PeriodMode = "daily" | "monthly" | "yearly";

export function SuperAdminOverview() {
  useMimoStoreTick();
  const [period, setPeriod] = useState<PeriodMode>("daily");

  const users = mimoStore.getAllUsers();
  const pages = mimoStore.getGreetingPages();
  const shops = mimoStore.getShops();
  const orders = mimoStore.getOrders();
  const payments = mimoStore.getPayments();
  const logs = mimoStore.getAuditLogs();

  // Umumiy moliyaviy ko'rsatkichlar
  const qrRevenue = pages.filter((p) => p.isPaid).length * 5900;
  const shopOrdersRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + (o.platformFee ?? 5000), 0);
  const monthlySubRevenue =
    payments.filter(
      (p) => p.targetType === "shop_monthly" && p.status === "approved",
    ).length * 200000;

  const totalPlatformProfit = qrRevenue + shopOrdersRevenue + monthlySubRevenue;
  const totalShopsSales = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  // Kunlik / Oylik / Yillik diagramma ma'lumotlari
  const chartBuckets = useMemo(() => {
    const now = new Date();
    const buckets: {
      label: string;
      key: string;
      usersCount: number;
      qrCount: number;
      salesSum: number;
      profitSum: number;
    }[] = [];

    if (period === "daily") {
      // Oxirgi 7 kun
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        const label = `${d.getDate().toString().padStart(2, "0")}.${(d.getMonth() + 1).toString().padStart(2, "0")}`;
        buckets.push({
          label,
          key,
          usersCount: 0,
          qrCount: 0,
          salesSum: 0,
          profitSum: 0,
        });
      }
      users.forEach((u) => {
        const k = u.joinedAt.slice(0, 10);
        const b = buckets.find((x) => x.key === k);
        if (b) b.usersCount += 1;
      });
      pages.forEach((p) => {
        const k = p.createdAt.slice(0, 10);
        const b = buckets.find((x) => x.key === k);
        if (b) {
          b.qrCount += 1;
          b.profitSum += 5900;
        }
      });
      orders.forEach((o) => {
        if (o.status === "cancelled") return;
        const k = o.createdAt.slice(0, 10);
        const b = buckets.find((x) => x.key === k);
        if (b) {
          b.salesSum += o.totalAmount;
          b.profitSum += o.platformFee ?? 5000;
        }
      });
    } else if (period === "monthly") {
      // Oxirgi 6 oy
      const monthNames = [
        "Yan",
        "Fev",
        "Mar",
        "Apr",
        "May",
        "Iyun",
        "Iyul",
        "Avg",
        "Sen",
        "Okt",
        "Noy",
        "Dek",
      ];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        buckets.push({
          label: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
          key,
          usersCount: 0,
          qrCount: 0,
          salesSum: 0,
          profitSum: 0,
        });
      }
      users.forEach((u) => {
        const k = u.joinedAt.slice(0, 7);
        const b = buckets.find((x) => x.key === k);
        if (b) b.usersCount += 1;
      });
      pages.forEach((p) => {
        const k = p.createdAt.slice(0, 7);
        const b = buckets.find((x) => x.key === k);
        if (b) {
          b.qrCount += 1;
          b.profitSum += 5900;
        }
      });
      orders.forEach((o) => {
        if (o.status === "cancelled") return;
        const k = o.createdAt.slice(0, 7);
        const b = buckets.find((x) => x.key === k);
        if (b) {
          b.salesSum += o.totalAmount;
          b.profitSum += o.platformFee ?? 5000;
        }
      });
    } else {
      // Oxirgi 4 yil
      for (let i = 3; i >= 0; i--) {
        const y = String(now.getFullYear() - i);
        buckets.push({
          label: `${y}-yil`,
          key: y,
          usersCount: 0,
          qrCount: 0,
          salesSum: 0,
          profitSum: 0,
        });
      }
      users.forEach((u) => {
        const k = u.joinedAt.slice(0, 4);
        const b = buckets.find((x) => x.key === k);
        if (b) b.usersCount += 1;
      });
      pages.forEach((p) => {
        const k = p.createdAt.slice(0, 4);
        const b = buckets.find((x) => x.key === k);
        if (b) {
          b.qrCount += 1;
          b.profitSum += 5900;
        }
      });
      orders.forEach((o) => {
        if (o.status === "cancelled") return;
        const k = o.createdAt.slice(0, 4);
        const b = buckets.find((x) => x.key === k);
        if (b) {
          b.salesSum += o.totalAmount;
          b.profitSum += o.platformFee ?? 5000;
        }
      });
    }

    return buckets;
  }, [period, users, pages, orders]);

  const maxActivity = Math.max(
    1,
    ...chartBuckets.map((b) => Math.max(b.usersCount, b.qrCount)),
  );
  const maxMoney = Math.max(
    1,
    ...chartBuckets.map((b) => Math.max(b.salesSum, b.profitSum)),
  );

  return (
    <div className="space-y-8">
      {/* ASOSIY KO'RSATKICHLAR KARTALARI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <CardDescription>Jami foydalanuvchilar</CardDescription>
          <CardTitle className="mt-1 text-3xl">{users.length} ta</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Adminlar: {users.filter((u) => u.isAdmin).length} ta
          </p>
        </Card>

        <Card className="p-5">
          <CardDescription>Yaratilgan QR-kodlar</CardDescription>
          <CardTitle className="mt-1 text-3xl text-primary">
            {pages.length} ta
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            5 900 so‘m tarif bo‘yicha
          </p>
        </Card>

        <Card className="p-5">
          <CardDescription>Do‘konlar savdo aylanmasi</CardDescription>
          <CardTitle className="mt-1 text-2xl">
            {totalShopsSales.toLocaleString("uz-UZ")} so‘m
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {shops.length} ta do‘kon · {orders.length} ta buyurtma
          </p>
        </Card>

        <Card className="border-emerald-500/30 bg-emerald-500/5 p-5">
          <CardDescription className="text-emerald-700">
            Platforma sof foydasi
          </CardDescription>
          <CardTitle className="mt-1 text-2xl text-emerald-700">
            {totalPlatformProfit.toLocaleString("uz-UZ")} so‘m
          </CardTitle>
          <p className="mt-1 text-xs text-emerald-600">
            QR + Do‘kon komissiyasi / obuna
          </p>
        </Card>
      </div>

      {/* DAVR TANLASH: KUNLIK / OYLIK / YILLIK */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">
          📈 O‘sish va Daromad Diagrammalari
        </h2>
        <div className="flex gap-1.5 rounded-xl bg-muted p-1">
          {(
            [
              ["daily", "Kunlik (7 kun)"],
              ["monthly", "Oylik (6 oy)"],
              ["yearly", "Yillik"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPeriod(key)}
              className={
                period === key
                  ? "rounded-lg bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm"
                  : "rounded-lg px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 2 TA DIAGRAMMA YONMA-YON */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1-DIAGRAMMA: FOYDALANUVCHILAR VA QR-KODLAR SONI */}
        <Card className="p-6">
          <CardTitle className="text-base">
            👥 Yangi foydalanuvchilar va 🎁 Olingan QR-kodlar
          </CardTitle>
          <div className="mt-2 flex gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />{" "}
              Qo‘shilgan odamlar
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />{" "}
              Yaratilgan QR-kodlar
            </span>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-2 border-b border-border pb-2">
            {chartBuckets.map((b) => {
              const uPct = Math.max(
                6,
                Math.round((b.usersCount / maxActivity) * 100),
              );
              const qPct = Math.max(
                6,
                Math.round((b.qrCount / maxActivity) * 100),
              );
              return (
                <div
                  key={b.key}
                  className="flex flex-1 flex-col items-center gap-1"
                >
                  <div className="flex h-40 w-full items-end justify-center gap-1">
                    <div
                      title={`Foydalanuvchilar: ${b.usersCount}`}
                      style={{ height: `${uPct}%` }}
                      className="w-3.5 rounded-t-md bg-indigo-500 transition-all"
                    />
                    <div
                      title={`QR-kodlar: ${b.qrCount}`}
                      style={{ height: `${qPct}%` }}
                      className="w-3.5 rounded-t-md bg-pink-500 transition-all"
                    />
                  </div>
                  <span className="text-[10px] font-semibold">
                    {b.usersCount}/{b.qrCount}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 2-DIAGRAMMA: DO'KONLAR SAVDOSI VA PLATFORMA FOYDASI */}
        <Card className="p-6">
          <CardTitle className="text-base">
            💰 Do‘konlar sotuv hajmi va Platforma foydasi (so‘m)
          </CardTitle>
          <div className="mt-2 flex gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />{" "}
              Do‘konlar savdosi
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />{" "}
              Sizning foydangiz
            </span>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-2 border-b border-border pb-2">
            {chartBuckets.map((b) => {
              const sPct = Math.max(
                6,
                Math.round((b.salesSum / maxMoney) * 100),
              );
              const pPct = Math.max(
                6,
                Math.round((b.profitSum / maxMoney) * 100),
              );
              return (
                <div
                  key={b.key}
                  className="flex flex-1 flex-col items-center gap-1"
                >
                  <div className="flex h-40 w-full items-end justify-center gap-1">
                    <div
                      title={`Savdo: ${b.salesSum.toLocaleString("uz-UZ")} so'm`}
                      style={{ height: `${sPct}%` }}
                      className="w-3.5 rounded-t-md bg-violet-500 transition-all"
                    />
                    <div
                      title={`Foyda: ${b.profitSum.toLocaleString("uz-UZ")} so'm`}
                      style={{ height: `${pPct}%` }}
                      className="w-3.5 rounded-t-md bg-emerald-500 transition-all"
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-700">
                    {Math.round(b.profitSum / 1000)}k
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* SO'NGGI HARAKATLAR TARIXI (AUDIT LOG) */}
      <Card className="p-6">
        <CardTitle className="text-base">
          📜 Platformadagi so‘nggi amallar (Real vaqtda)
        </CardTitle>
        <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Hozircha harakatlar qayd etilmagan.
            </p>
          ) : (
            logs.slice(0, 20).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-3.5 py-2 text-xs"
              >
                <span>
                  <b className="text-primary">{log.actor}</b> — {log.action}
                </span>
                <span className="text-muted-foreground">
                  {new Date(log.createdAt).toLocaleString("uz-UZ")}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
