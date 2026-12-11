import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OrderQrConfirmView } from "@/features/shop/order-qr-confirm-view";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; orderId: string }>;
}) {
  const { locale, orderId } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <Suspense
      fallback={
        <main className="container py-20 text-center text-sm text-muted-foreground">
          Buyurtma tasdiqlanmoqda...
        </main>
      }
    >
      <OrderQrConfirmView locale={locale} orderId={orderId} />
    </Suspense>
  );
}
