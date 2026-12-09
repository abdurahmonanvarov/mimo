import { notFound } from "next/navigation";
import { DashboardHome } from "@/features/auth/dashboard-home";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return <DashboardHome locale={locale} t={t.dashboard} modules={t.modules} />;
}
