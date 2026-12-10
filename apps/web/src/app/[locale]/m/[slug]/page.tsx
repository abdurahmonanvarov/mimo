import { notFound } from "next/navigation";
import { PublicGreetingView } from "@/features/moments/public-greeting-view";
import { isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  return <PublicGreetingView locale={locale} slug={slug} />;
}
