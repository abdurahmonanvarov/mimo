import { notFound } from "next/navigation";
import { ShopCatalog } from "@/features/shop/shop-catalog";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ShopCatalog locale={locale} />;
}
