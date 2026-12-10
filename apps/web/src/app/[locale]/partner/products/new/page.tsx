import { notFound } from "next/navigation";
import { PartnerNewProductForm } from "@/features/partner/product-new-form";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PartnerNewProductForm locale={locale} />;
}
