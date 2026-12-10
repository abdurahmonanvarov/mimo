import { notFound } from "next/navigation";
import { PartnerShopForm } from "@/features/partner/shop-form";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PartnerShopForm locale={locale} />;
}
