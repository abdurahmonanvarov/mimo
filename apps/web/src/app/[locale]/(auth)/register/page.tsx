import { notFound } from "next/navigation";
import { AuthForm } from "@/features/auth/auth-form";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <main className="container py-10 md:py-16">
      <AuthForm mode="register" locale={locale} t={t.auth} />
    </main>
  );
}
