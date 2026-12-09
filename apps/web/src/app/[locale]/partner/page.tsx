import { notFound } from "next/navigation";
import { PartnerDashboard } from "@/features/partner/partner-dashboard";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PartnerDashboard locale={locale} />;
}
