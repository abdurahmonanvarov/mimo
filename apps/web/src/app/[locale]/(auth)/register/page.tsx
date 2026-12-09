import { notFound } from "next/navigation";
import { RegisterForm } from "@/features/auth/register-form";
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
      <RegisterForm locale={locale} t={t.auth} />
    </main>
  );
}
