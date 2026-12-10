import { notFound } from "next/navigation";
import { GreetingPagesManager } from "@/features/moments/greeting-pages-manager";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <GreetingPagesManager locale={locale} />;
}
