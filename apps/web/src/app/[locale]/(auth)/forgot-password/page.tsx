import { notFound } from "next/navigation";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ reason?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { reason } = await searchParams;
  const t = await getDictionary(locale);
  return (
    <main className="container py-10 md:py-16">
      <ForgotPasswordForm
        locale={locale}
        t={t.forgot}
        wrongPassword={reason === "wrong-password"}
      />
    </main>
  );
}
