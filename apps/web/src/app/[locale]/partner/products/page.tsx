import { notFound } from "next/navigation";
import { PartnerProductsManager } from "@/features/partner/products-manager";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PartnerProductsManager locale={locale} />;
}
