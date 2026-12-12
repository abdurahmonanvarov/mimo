"use client";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";

export function SuperAdminPaymentsManager() {
  useMimoStoreTick();
  const payments = mimoStore.getPayments();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-xs font-semibold text-primary">
          💳 Qabul qiluvchi karta raqami:
        </p>
        <p className="mt-1 font-display text-lg font-bold tracking-wider">
          9860 1201 1273 0722 (HUMO)
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          QR-kod sahifasi: <b>5 900 so‘m</b> · Do‘kon buyurtmasi:{" "}
          <b>5 000 so‘m</b> · Do‘kon oylik obunasi: <b>200 000 so‘m</b>
        </p>
      </div>

      {payments.length === 0 ? (
        <Card className="p-8 text-center">
          <CardTitle>Hozircha to‘lov cheklari yo‘q</CardTitle>
          <CardDescription className="mt-1">
            Foydalanuvchilar yoki do‘konlar to‘lov chekini yuborganida shu yerda
            tasdiqlashingiz mumkin bo‘ladi.
          </CardDescription>
        </Card>
      ) : (
        <div className="space-y-3">
          {payments.map((pay) => (
            <Card key={pay.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{pay.id}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        pay.status === "approved"
                          ? "bg-emerald-500/15 text-emerald-700"
                          : pay.status === "rejected"
                            ? "bg-destructive/15 text-destructive"
                            : "bg-amber-500/15 text-amber-700"
                      }`}
                    >
                      {pay.status === "approved"
                        ? "✅ Tasdiqlangan"
                        : pay.status === "rejected"
                          ? "❌ Rad etilgan"
                          : "⏳ Kutilmoqda"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">
                    <b>{pay.userName}</b> ({pay.userEmail}) —{" "}
                    <span className="text-primary">{pay.targetTitle}</span>
                  </p>
                  {pay.receiptNote && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Izoh: {pay.receiptNote}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <span className="font-display text-xl font-bold text-primary">
                    {pay.amount.toLocaleString("uz-UZ")} so‘m
                  </span>
                  {pay.status === "pending" && (
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                        onClick={() =>
                          mimoStore.reviewPayment(pay.id, "approved")
                        }
                      >
                        ✅ Tasdiqlash
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() =>
                          mimoStore.reviewPayment(pay.id, "rejected")
                        }
                      >
                        Rad etish
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
