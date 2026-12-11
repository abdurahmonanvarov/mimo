import { notFound } from "next/navigation";
import { BuyerOrdersView } from "@/features/shop/buyer-orders-view";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <BuyerOrdersView locale={locale} />;
}
